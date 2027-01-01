"use client";

import * as React from "react";
import Link from "next/link";
import { Battery, Minus, Plus, Sun, Trash2, Zap } from "lucide-react";
import {
  APPLIANCE_PRESETS,
  computeSizing,
  type ApplianceInput,
  type BatteryChemistry,
} from "@/lib/sizing-engine";
import { cn } from "@/lib/company";
import { buttonStyles } from "@/components/ui/Button";

interface Row extends ApplianceInput {
  key: string;
}

function numberFmt(n: number, digits = 1) {
  return n.toLocaleString("en-NG", { maximumFractionDigits: digits });
}

export function LoadCalculator() {
  const [rows, setRows] = React.useState<Row[]>([
    {
      key: "r1",
      presetId: "inverter-ac-1hp",
      label: "Inverter AC (1HP)",
      watts: 800,
      quantity: 1,
      hoursPerDay: 8,
      surgeMultiplier: 1.2,
    },
    {
      key: "r2",
      presetId: "lighting-points",
      label: "LED Lighting (per 10 points)",
      watts: 100,
      quantity: 1,
      hoursPerDay: 6,
      surgeMultiplier: 1,
    },
  ]);
  const [autonomyHours, setAutonomyHours] = React.useState(8);
  const [gridHours, setGridHours] = React.useState(6);
  const [chemistry, setChemistry] = React.useState<BatteryChemistry>("lifepo4");

  const result = React.useMemo(
    () =>
      computeSizing({
        appliances: rows,
        backupAutonomyHours: autonomyHours,
        dailyGridHours: gridHours,
        chemistry,
      }),
    [rows, autonomyHours, gridHours, chemistry]
  );

  const quoteUrl = React.useMemo(() => {
    const params = new URLSearchParams();
    params.set("load", String(result.totalRunningWatts));
    params.set("inverter", String(result.recommendedInverterKva));
    params.set("battery", String(result.recommendedBatteryKwh));
    params.set("solar", String(result.recommendedSolarWatts));
    return `/quote?${params.toString()}`;
  }, [result]);

  function updateRow(key: string, patch: Partial<Row>) {
    setRows((rs) => rs.map((r) => (r.key === key ? { ...r, ...patch } : r)));
  }

  function applyPreset(key: string, presetId: string) {
    const preset = APPLIANCE_PRESETS.find((p) => p.id === presetId);
    if (!preset) return;
    updateRow(key, {
      presetId,
      label: preset.label,
      watts: preset.watts,
      hoursPerDay: preset.defaultHoursPerDay,
      surgeMultiplier: preset.surgeMultiplier,
    });
  }

  function addRow() {
    setRows((rs) => [
      ...rs,
      {
        key: `r-${Date.now()}`,
        presetId: "",
        label: "Custom Appliance",
        watts: 100,
        quantity: 1,
        hoursPerDay: 4,
        surgeMultiplier: 1,
      },
    ]);
  }

  function removeRow(key: string) {
    setRows((rs) => rs.filter((r) => r.key !== key));
  }

  const inputCls =
    "w-full rounded-lg border border-slate-300 bg-white px-2.5 py-2 text-sm text-slate-900 focus:border-amber-500 focus:outline-none focus:ring-1 focus:ring-amber-500";

  return (
    <div className="grid gap-8 lg:grid-cols-12">
      {/* Inputs */}
      <div className="lg:col-span-7">
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
          <h2 className="text-lg font-bold text-slate-950">Your Appliances</h2>
          <p className="mt-1 text-sm text-slate-600">
            Pick preset Nigerian appliances or enter custom wattage, quantity, and daily hours.
          </p>

          <div className="mt-5 space-y-3">
            {rows.map((row) => (
              <div
                key={row.key}
                className="rounded-xl border border-slate-200 bg-slate-50 p-3.5"
              >
                <div className="grid grid-cols-12 items-end gap-2.5">
                  <div className="col-span-12 sm:col-span-5">
                    <label className="mb-1 block text-xs font-semibold text-slate-600">
                      Appliance
                    </label>
                    <select
                      value={row.presetId ?? ""}
                      onChange={(e) => {
                        if (e.target.value) applyPreset(row.key, e.target.value);
                      }}
                      className={inputCls}
                    >
                      <option value="">Custom: {row.label}</option>
                      {APPLIANCE_PRESETS.map((p) => (
                        <option key={p.id} value={p.id}>
                          {p.label} ({p.watts}W)
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="col-span-4 sm:col-span-2">
                    <label className="mb-1 block text-xs font-semibold text-slate-600">
                      Watts
                    </label>
                    <input
                      type="number"
                      min={0}
                      value={row.watts}
                      onChange={(e) =>
                        updateRow(row.key, { watts: Number(e.target.value) || 0 })
                      }
                      className={inputCls}
                    />
                  </div>

                  <div className="col-span-4 sm:col-span-2">
                    <label className="mb-1 block text-xs font-semibold text-slate-600">
                      Qty
                    </label>
                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        aria-label="Decrease quantity"
                        onClick={() =>
                          updateRow(row.key, { quantity: Math.max(0, row.quantity - 1) })
                        }
                        className="rounded-md border border-slate-300 bg-white p-1.5 text-slate-600 hover:bg-slate-100 cursor-pointer"
                      >
                        <Minus className="h-3.5 w-3.5" />
                      </button>
                      <span className="w-6 text-center font-mono text-sm font-semibold">
                        {row.quantity}
                      </span>
                      <button
                        type="button"
                        aria-label="Increase quantity"
                        onClick={() => updateRow(row.key, { quantity: row.quantity + 1 })}
                        className="rounded-md border border-slate-300 bg-white p-1.5 text-slate-600 hover:bg-slate-100 cursor-pointer"
                      >
                        <Plus className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>

                  <div className="col-span-3 sm:col-span-2">
                    <label className="mb-1 block text-xs font-semibold text-slate-600">
                      Hrs/Day
                    </label>
                    <input
                      type="number"
                      min={0}
                      max={24}
                      step={0.5}
                      value={row.hoursPerDay}
                      onChange={(e) =>
                        updateRow(row.key, { hoursPerDay: Number(e.target.value) || 0 })
                      }
                      className={inputCls}
                    />
                  </div>

                  <div className="col-span-1 sm:col-span-1 flex justify-end">
                    <button
                      type="button"
                      aria-label="Remove appliance"
                      onClick={() => removeRow(row.key)}
                      className="rounded-md p-1.5 text-slate-400 hover:bg-red-50 hover:text-red-600 cursor-pointer"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>

          <button
            type="button"
            onClick={addRow}
            className={buttonStyles("outline", "sm", "mt-4")}
          >
            <Plus className="h-4 w-4" /> Add Appliance
          </button>

          {/* Environment inputs */}
          <div className="mt-6 grid gap-4 border-t border-slate-200 pt-5 sm:grid-cols-3">
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                Backup autonomy (hours): <span className="font-mono">{autonomyHours}h</span>
              </label>
              <input
                type="range"
                min={1}
                max={24}
                value={autonomyHours}
                onChange={(e) => setAutonomyHours(Number(e.target.value))}
                className="w-full accent-amber-500"
              />
            </div>
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                Daily grid (NEPA/GEN) hours: <span className="font-mono">{gridHours}h</span>
              </label>
              <input
                type="range"
                min={0}
                max={24}
                value={gridHours}
                onChange={(e) => setGridHours(Number(e.target.value))}
                className="w-full accent-amber-500"
              />
            </div>
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                Battery chemistry
              </label>
              <div className="flex gap-2">
                {(["lifepo4", "tubular"] as const).map((c) => (
                  <button
                    key={c}
                    type="button"
                    onClick={() => setChemistry(c)}
                    className={cn(
                      "flex-1 rounded-lg border px-2 py-2 text-xs font-semibold cursor-pointer",
                      chemistry === c
                        ? "border-slate-900 bg-slate-900 text-white"
                        : "border-slate-300 bg-white text-slate-700"
                    )}
                  >
                    {c === "lifepo4" ? "LiFePO4 Lithium" : "Tubular"}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Results */}
      <div className="lg:col-span-5">
        <div className="sticky top-20 rounded-2xl border border-slate-800 bg-slate-950 p-6 text-white shadow-lg">
          <h2 className="text-lg font-bold">Recommended System</h2>
          <p className="mt-1 text-xs text-slate-400">
            Indicative estimate — final sizing is confirmed on your free site survey.
          </p>

          <div className="mt-5 space-y-4">
            <div className="flex items-center justify-between rounded-xl bg-white/5 px-4 py-3.5">
              <span className="flex items-center gap-2 text-sm text-slate-300">
                <Zap className="h-4 w-4 text-amber-400" /> Hybrid Inverter
              </span>
              <span className="font-mono text-xl font-bold text-amber-400">
                {result.recommendedInverterKva} kVA
              </span>
            </div>
            <div className="flex items-center justify-between rounded-xl bg-white/5 px-4 py-3.5">
              <span className="flex items-center gap-2 text-sm text-slate-300">
                <Battery className="h-4 w-4 text-amber-400" />{" "}
                {chemistry === "lifepo4" ? "LiFePO4 Battery" : "Tubular Battery"}
              </span>
              <span className="font-mono text-xl font-bold text-amber-400">
                {numberFmt(result.recommendedBatteryKwh)} kWh
              </span>
            </div>
            <div className="flex items-center justify-between rounded-xl bg-white/5 px-4 py-3.5">
              <span className="flex items-center gap-2 text-sm text-slate-300">
                <Sun className="h-4 w-4 text-amber-400" /> Solar Array
              </span>
              <span className="font-mono text-xl font-bold text-amber-400">
                {numberFmt(result.recommendedSolarWatts / 1000)} kWp
              </span>
            </div>
          </div>

          <div className="mt-5 grid grid-cols-3 gap-2 border-t border-white/10 pt-4 text-center">
            <div>
              <p className="font-mono text-sm font-bold text-white">
                {numberFmt(result.totalRunningWatts / 1000)} kW
              </p>
              <p className="text-[10px] uppercase tracking-wide text-slate-500">Running Load</p>
            </div>
            <div>
              <p className="font-mono text-sm font-bold text-white">
                {numberFmt(result.peakSurgeWatts / 1000)} kW
              </p>
              <p className="text-[10px] uppercase tracking-wide text-slate-500">Surge Peak</p>
            </div>
            <div>
              <p className="font-mono text-sm font-bold text-white">
                {numberFmt(result.dailyEnergyWh / 1000)} kWh
              </p>
              <p className="text-[10px] uppercase tracking-wide text-slate-500">Daily Energy</p>
            </div>
          </div>

          {result.notes.length > 0 && (
            <ul className="mt-4 space-y-1.5 text-xs text-slate-400">
              {result.notes.map((n) => (
                <li key={n}>&bull; {n}</li>
              ))}
            </ul>
          )}

          <Link href={quoteUrl} className={buttonStyles("primary", "lg", "mt-6 w-full")}>
            Send This Sizing for a Formal Quote
          </Link>
        </div>
      </div>
    </div>
  );
}
