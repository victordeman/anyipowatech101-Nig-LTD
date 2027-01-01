import { describe, expect, it } from "vitest";
import { APPLIANCE_PRESETS, computeSizing } from "@/lib/sizing-engine";

function preset(id: string) {
  const p = APPLIANCE_PRESETS.find((x) => x.id === id);
  if (!p) throw new Error(`Unknown preset ${id}`);
  return p;
}

describe("computeSizing", () => {
  it("handles an empty appliance list without crashing", () => {
    const result = computeSizing({
      appliances: [],
      backupAutonomyHours: 8,
      dailyGridHours: 6,
      chemistry: "lifepo4",
    });
    expect(result.totalRunningWatts).toBe(0);
    expect(result.recommendedInverterKva).toBeGreaterThan(0);
    expect(result.recommendedBatteryKwh).toBe(0);
    expect(result.notes.length).toBeGreaterThan(0);
  });

  it("sizes a typical family home correctly", () => {
    const result = computeSizing({
      appliances: [
        { label: preset("inverter-ac-1hp").label, watts: 800, quantity: 2, hoursPerDay: 8, surgeMultiplier: 1.2 },
        { label: "Freezer", watts: 200, quantity: 1, hoursPerDay: 10, surgeMultiplier: 4 },
        { label: "Lights", watts: 100, quantity: 1, hoursPerDay: 6, surgeMultiplier: 1 },
        { label: "TV + Electronics", watts: 200, quantity: 1, hoursPerDay: 6, surgeMultiplier: 1 },
        { label: "Fans", watts: 75, quantity: 3, hoursPerDay: 10, surgeMultiplier: 2 },
      ],
      backupAutonomyHours: 8,
      dailyGridHours: 5,
      chemistry: "lifepo4",
    });
    // running ≈ 1600+200+100+200+225 = 2325W; inverter must cover surge of freezer-starting scenario
    expect(result.recommendedInverterKva).toBeGreaterThanOrEqual(5);
    expect(result.recommendedBatteryKwh).toBeGreaterThan(5);
    expect(result.recommendedSolarWatts).toBeGreaterThanOrEqual(2200);
    expect(result.batteryDepthOfDischarge).toBe(0.8);
  });

  it("requires roughly double the battery capacity for tubular vs lifepo4", () => {
    const base = {
      appliances: [{ label: "Load", watts: 500, quantity: 1, hoursPerDay: 12, surgeMultiplier: 1 }],
      backupAutonomyHours: 10,
      dailyGridHours: 4,
    };
    const lithium = computeSizing({ ...base, chemistry: "lifepo4" });
    const tubular = computeSizing({ ...base, chemistry: "tubular" });
    const ratio = tubular.recommendedBatteryKwh / lithium.recommendedBatteryKwh;
    expect(ratio).toBeGreaterThan(1.4);
    expect(ratio).toBeLessThan(1.8);
    expect(tubular.batteryDepthOfDischarge).toBe(0.5);
  });

  it("accounts for high-surge borehole pump in inverter sizing", () => {
    const result = computeSizing({
      appliances: [
        { label: "Pump 1.5HP", watts: 1100, quantity: 1, hoursPerDay: 1.5, surgeMultiplier: 3 },
        { label: "Misc", watts: 400, quantity: 1, hoursPerDay: 8, surgeMultiplier: 1 },
      ],
      backupAutonomyHours: 4,
      dailyGridHours: 8,
      chemistry: "lifepo4",
    });
    // surge demand: (400 + 1100*3)=3700W ×1.25 headroom → needs ≥ ~4.6kW usable → at least 5kVA
    expect(result.recommendedInverterKva).toBeGreaterThanOrEqual(5);
    expect(result.peakSurgeWatts).toBeGreaterThan(result.totalRunningWatts);
  });

  it("zero-grid scenario scales battery to full-day autonomy needs", () => {
    const result = computeSizing({
      appliances: [{ label: "Base load", watts: 300, quantity: 1, hoursPerDay: 24, surgeMultiplier: 1 }],
      backupAutonomyHours: 24,
      dailyGridHours: 0,
      chemistry: "lifepo4",
    });
    // 300W×24h = 7200Wh/day; battery target ≥ 7200/0.8/0.9 = 10kWh
    expect(result.recommendedBatteryKwh).toBeGreaterThanOrEqual(9.9);
    expect(result.notes.some((n) => n.includes("grid"))).toBe(true);
  });

  it("reports battery capacity in kWh, not Wh (regression)", () => {
    // Default calculator rows: 1x Inverter AC 1HP (800W, 8h) + lighting (100W, 6h)
    // daily energy = 6400 + 600 = 7000Wh; grid deficit (24-6)/24 = 0.75 → 5250Wh target
    // battery = 5250 / (0.8 × 0.9) / 1000 ≈ 7.3 kWh
    const result = computeSizing({
      appliances: [
        { label: "Inverter AC (1HP)", watts: 800, quantity: 1, hoursPerDay: 8, surgeMultiplier: 1.2 },
        { label: "LED Lighting", watts: 100, quantity: 1, hoursPerDay: 6, surgeMultiplier: 1 },
      ],
      backupAutonomyHours: 8,
      dailyGridHours: 6,
      chemistry: "lifepo4",
    });
    expect(result.recommendedBatteryKwh).toBeCloseTo(7.3, 1);
    expect(result.recommendedBatteryKwh).toBeLessThan(100);
  });

  it("surge sizing is independent of appliance order (regression)", () => {
    const base = {
      backupAutonomyHours: 8,
      dailyGridHours: 6,
      chemistry: "lifepo4" as const,
    };
    const fan = { label: "Fan", watts: 75, quantity: 4, hoursPerDay: 10, surgeMultiplier: 2 };
    const freezer = { label: "Freezer", watts: 200, quantity: 1, hoursPerDay: 10, surgeMultiplier: 4 };
    const forward = computeSizing({ ...base, appliances: [fan, freezer] });
    const reversed = computeSizing({ ...base, appliances: [freezer, fan] });
    expect(forward.peakSurgeWatts).toBe(reversed.peakSurgeWatts);
    expect(forward.recommendedInverterKva).toBe(reversed.recommendedInverterKva);
    // worst case: freezer starts while fans run: (300) + 800 = 1100W surge
    expect(forward.peakSurgeWatts).toBe(1100);
  });

  it("default calculator rows recommend at least 2.5kVA under headroom rule", () => {
    const result = computeSizing({
      appliances: [
        { label: "Inverter AC (1HP)", watts: 800, quantity: 1, hoursPerDay: 8, surgeMultiplier: 1.2 },
        { label: "LED Lighting", watts: 100, quantity: 1, hoursPerDay: 6, surgeMultiplier: 1 },
      ],
      backupAutonomyHours: 8,
      dailyGridHours: 6,
      chemistry: "lifepo4",
    });
    // AC surge start while lights run: 100 + 960 = 1060W × 1.25 = 1325W → 1.5kVA×0.8=1200 insufficient → 2.5kVA
    expect(result.recommendedInverterKva).toBe(2.5);
  });

  it("solar array rounds up to 550W panel steps", () => {
    const result = computeSizing({
      appliances: [{ label: "Load", watts: 250, quantity: 1, hoursPerDay: 8, surgeMultiplier: 1 }],
      backupAutonomyHours: 6,
      dailyGridHours: 6,
      chemistry: "lifepo4",
    });
    expect(result.recommendedSolarWatts % 550).toBe(0);
  });
});
