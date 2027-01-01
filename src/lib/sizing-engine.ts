export type BatteryChemistry = "lifepo4" | "tubular";

export interface AppliancePreset {
  id: string;
  label: string;
  watts: number;
  surgeMultiplier: number;
  defaultHoursPerDay: number;
  highSurge: boolean;
}

export interface ApplianceInput {
  presetId?: string;
  label: string;
  watts: number;
  quantity: number;
  hoursPerDay: number;
  surgeMultiplier?: number;
}

export interface SizingInput {
  appliances: ApplianceInput[];
  backupAutonomyHours: number;
  dailyGridHours: number;
  chemistry: BatteryChemistry;
  peakSunHours?: number;
}

export interface SizingResult {
  totalRunningWatts: number;
  peakSurgeWatts: number;
  dailyEnergyWh: number;
  recommendedInverterKva: number;
  recommendedBatteryKwh: number;
  recommendedSolarWatts: number;
  batteryDepthOfDischarge: number;
  notes: string[];
}

export const APPLIANCE_PRESETS: AppliancePreset[] = [
  { id: "inverter-ac-1hp", label: "Inverter AC (1HP)", watts: 800, surgeMultiplier: 1.2, defaultHoursPerDay: 8, highSurge: false },
  { id: "inverter-ac-1-5hp", label: "Inverter AC (1.5HP)", watts: 1100, surgeMultiplier: 1.2, defaultHoursPerDay: 8, highSurge: false },
  { id: "standing-fan", label: "Standing / Ceiling Fan", watts: 75, surgeMultiplier: 2, defaultHoursPerDay: 10, highSurge: false },
  { id: "refrigerator", label: "Refrigerator", watts: 150, surgeMultiplier: 4, defaultHoursPerDay: 10, highSurge: true },
  { id: "deep-freezer", label: "Deep Freezer", watts: 200, surgeMultiplier: 4, defaultHoursPerDay: 10, highSurge: true },
  { id: "borehole-pump-1hp", label: "Borehole Pumping Machine (1HP)", watts: 750, surgeMultiplier: 3, defaultHoursPerDay: 1.5, highSurge: true },
  { id: "borehole-pump-1-5hp", label: "Borehole Pumping Machine (1.5HP)", watts: 1100, surgeMultiplier: 3, defaultHoursPerDay: 1.5, highSurge: true },
  { id: "led-tv", label: "LED TV (32–55 in)", watts: 80, surgeMultiplier: 1, defaultHoursPerDay: 5, highSurge: false },
  { id: "lighting-points", label: "LED Lighting (per 10 points)", watts: 100, surgeMultiplier: 1, defaultHoursPerDay: 6, highSurge: false },
  { id: "laptops-router", label: "Laptops, Router & Electronics", watts: 120, surgeMultiplier: 1, defaultHoursPerDay: 8, highSurge: false },
  { id: "microwave", label: "Microwave Oven (high draw)", watts: 1200, surgeMultiplier: 1.3, defaultHoursPerDay: 0.5, highSurge: true },
  { id: "pressing-iron", label: "Pressing Iron (high draw)", watts: 1500, surgeMultiplier: 1.1, defaultHoursPerDay: 1, highSurge: true },
  { id: "washing-machine", label: "Washing Machine", watts: 500, surgeMultiplier: 2.5, defaultHoursPerDay: 1, highSurge: true },
  { id: "water-heater", label: "Instant Water Heater (high draw)", watts: 3000, surgeMultiplier: 1.1, defaultHoursPerDay: 0.5, highSurge: true },
];

const LITHIUM_DOD = 0.8;
const TUBULAR_DOD = 0.5;
const INVERTER_EFFICIENCY = 0.9;
const SYSTEM_VOLTAGE_HEADROOM = 1.25;
const SOLAR_DERATE_FACTOR = 0.75;
const INVERTER_SIZES_KVA = [1.5, 2.5, 3.5, 5, 6.5, 8, 10, 12, 15, 20, 25, 30, 40, 50, 60, 80, 100];

export function computeSizing(input: SizingInput): SizingResult {
  const notes: string[] = [];
  const peakSunHours = input.peakSunHours ?? 4.5;

  let totalRunningWatts = 0;
  let peakSurgeWatts = 0;
  let dailyEnergyWh = 0;

  const activeAppliances = input.appliances.filter(
    (app) => app.watts > 0 && app.quantity > 0
  );

  for (const app of activeAppliances) {
    const running = app.watts * app.quantity;
    totalRunningWatts += running;
    dailyEnergyWh += running * Math.max(0, app.hoursPerDay);
  }

  // Worst-case surge: the heaviest-starting appliance kicks in while every
  // other appliance is already running. Computed in a second pass so appliance
  // order never affects the result.
  peakSurgeWatts = totalRunningWatts;
  for (const app of activeAppliances) {
    const running = app.watts * app.quantity;
    const surgeMultiplier = app.surgeMultiplier ?? 1;
    if (surgeMultiplier <= 1) continue;
    const startingDemand = totalRunningWatts - running + running * surgeMultiplier;
    if (startingDemand > peakSurgeWatts) {
      peakSurgeWatts = startingDemand;
    }
  }

  // Inverter sizing: must cover max(running, surge) with headroom
  const inverterDemandWatts = Math.max(totalRunningWatts, peakSurgeWatts) * SYSTEM_VOLTAGE_HEADROOM;
  const inverterKvaW = INVERTER_SIZES_KVA.find((kva) => kva * 1000 * 0.8 >= inverterDemandWatts);
  const recommendedInverterKva = inverterKvaW ?? INVERTER_SIZES_KVA[INVERTER_SIZES_KVA.length - 1];

  // Battery sizing: autonomy-driven, then never below daily needs if grid is weak
  const dod = input.chemistry === "lifepo4" ? LITHIUM_DOD : TUBULAR_DOD;
  const autonomyWh = dailyEnergyWh * Math.min(input.backupAutonomyHours / 24, 1);
  const gridDeficit = Math.max(0, 24 - input.dailyGridHours) / 24;
  const deficitWh = dailyEnergyWh * gridDeficit;
  const targetWh = Math.max(autonomyWh, deficitWh);
  const batteryWhRaw = targetWh / (dod * INVERTER_EFFICIENCY);
  const recommendedBatteryKwh = Math.round((batteryWhRaw / 1000) * 10) / 10;

  // Solar sizing: replenish daily usage within sun hours, derated for losses
  const solarWattsRaw = (dailyEnergyWh / (peakSunHours * SOLAR_DERATE_FACTOR)) || 0;
  const panelWattStep = 550;
  const recommendedSolarWatts = Math.ceil(solarWattsRaw / panelWattStep) * panelWattStep;

  if (input.appliances.length === 0) {
    notes.push("Add appliances to size your system accurately.");
  }
  if (input.chemistry === "tubular") {
    notes.push("Tubular batteries use 50% depth of discharge — LiFePO4 cuts required capacity nearly in half.");
  }
  if (input.dailyGridHours < 8) {
    notes.push("With limited grid hours, the system is sized to cover most of your daily energy from solar and storage.");
  }

  return {
    totalRunningWatts: Math.round(totalRunningWatts),
    peakSurgeWatts: Math.round(peakSurgeWatts),
    dailyEnergyWh: Math.round(dailyEnergyWh),
    recommendedInverterKva,
    recommendedBatteryKwh,
    recommendedSolarWatts,
    batteryDepthOfDischarge: dod,
    notes,
  };
}
