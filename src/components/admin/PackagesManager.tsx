"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { Loader2 } from "lucide-react";
import type { AdminPackageRow } from "@/lib/admin-store";
import { formatNgn, PACKAGE_TIER_LABELS } from "@/lib/company";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";

export function PackagesManager({ packages }: { packages: AdminPackageRow[] }) {
  const router = useRouter();
  const [busyId, setBusyId] = React.useState<string | null>(null);
  const [error, setError] = React.useState<string | null>(null);
  const [prices, setPrices] = React.useState<Record<string, string>>({});

  async function patchPackage(id: string, patch: Record<string, unknown>) {
    setBusyId(id);
    setError(null);
    try {
      const res = await fetch("/api/admin/packages", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id, ...patch }),
      });
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        setError(data.error || "Update failed");
      }
      router.refresh();
    } finally {
      setBusyId(null);
    }
  }

  return (
    <div>
      <p className="text-sm text-slate-600">
        Edit pricing, stock, and featured status. Changes reflect on the public catalog
        immediately.
      </p>

      {error && (
        <p className="mt-4 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {error}
        </p>
      )}

      <div className="mt-5 space-y-4">
        {packages.map((pkg) => (
          <div
            key={pkg.id}
            className="grid gap-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm lg:grid-cols-12 lg:items-center"
          >
            <div className="lg:col-span-4">
              <div className="flex flex-wrap items-center gap-2">
                <Badge tone="amber">{PACKAGE_TIER_LABELS[pkg.tier]}</Badge>
              </div>
              <h3 className="mt-1.5 text-sm font-bold text-slate-950">{pkg.name}</h3>
              <p className="font-mono text-xs text-slate-500">
                {pkg.inverterKva > 0 && `${pkg.inverterKva}kVA • `}
                {pkg.batteryKwh > 0 && `${pkg.batteryKwh}kWh • `}
                {pkg.panelWatts > 0 && `${(pkg.panelWatts / 1000).toFixed(1)}kWp`}
              </p>
            </div>

            <div className="lg:col-span-3">
              <label className="mb-1 block text-xs font-semibold text-slate-600">
                Price (₦ — empty = Request Quote)
              </label>
              <div className="flex gap-2">
                <input
                  type="number"
                  min={0}
                  placeholder={pkg.priceNgn != null ? String(pkg.priceNgn) : "Request Quote"}
                  value={prices[pkg.id] ?? ""}
                  onChange={(e) =>
                    setPrices((p) => ({ ...p, [pkg.id]: e.target.value }))
                  }
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 font-mono text-sm"
                />
                <Button
                  size="sm"
                  variant="outline"
                  disabled={busyId === pkg.id || prices[pkg.id] === undefined || prices[pkg.id] === ""}
                  onClick={() => {
                    const raw = prices[pkg.id];
                    patchPackage(pkg.id, {
                      priceNgn: raw && raw.length > 0 ? Number(raw) : null,
                    });
                    setPrices((p) => {
                      const next = { ...p };
                      delete next[pkg.id];
                      return next;
                    });
                  }}
                >
                  {busyId === pkg.id ? <Loader2 className="h-4 w-4 animate-spin" /> : "Save"}
                </Button>
              </div>
              <p className="mt-1 font-mono text-xs text-slate-500">
                Current: {formatNgn(pkg.priceNgn)}
              </p>
            </div>

            <div className="flex flex-wrap gap-2 lg:col-span-5 lg:justify-end">
              <button
                type="button"
                disabled={busyId === pkg.id}
                onClick={() => patchPackage(pkg.id, { inStock: !pkg.inStock })}
                className="cursor-pointer"
              >
                <Badge tone={pkg.inStock ? "emerald" : "red"}>
                  {pkg.inStock ? "In Stock" : "Out of Stock"}
                </Badge>
              </button>
              <button
                type="button"
                disabled={busyId === pkg.id}
                onClick={() => patchPackage(pkg.id, { featured: !pkg.featured })}
                className="cursor-pointer"
              >
                <Badge tone={pkg.featured ? "blue" : "slate"}>
                  {pkg.featured ? "Featured" : "Standard"}
                </Badge>
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
