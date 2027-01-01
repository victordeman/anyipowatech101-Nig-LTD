"use client";

import * as React from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { ArrowRight, CheckCircle2 } from "lucide-react";
import type { PackageTier } from "@prisma/client";
import type { PublicPackage } from "@/lib/catalog";
import { cn, formatNgn, PACKAGE_TIER_LABELS } from "@/lib/company";
import { Badge } from "@/components/ui/Badge";
import { buttonStyles } from "@/components/ui/Button";

const TIER_TABS: Array<{ value: "ALL" | PackageTier; label: string }> = [
  { value: "ALL", label: "All Packages" },
  { value: "RESIDENTIAL", label: "Residential" },
  { value: "COMMERCIAL", label: "Commercial" },
  { value: "INDUSTRIAL", label: "Industrial" },
  { value: "HARDWARE_SUPPLY", label: "Hardware Supply" },
];

export function PackagesCatalog({ packages }: { packages: PublicPackage[] }) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const paramTier = searchParams.get("tier");
  const activeTier: "ALL" | PackageTier = TIER_TABS.some((t) => t.value === paramTier)
    ? (paramTier as PackageTier)
    : "ALL";

  const setTier = React.useCallback(
    (value: string) => {
      const params = new URLSearchParams(searchParams.toString());
      if (value === "ALL") params.delete("tier");
      else params.set("tier", value);
      const qs = params.toString();
      router.replace(`/packages${qs ? `?${qs}` : ""}`, { scroll: false });
    },
    [router, searchParams]
  );

  const filtered =
    activeTier === "ALL" ? packages : packages.filter((p) => p.tier === activeTier);

  return (
    <div>
      <div className="flex flex-wrap gap-2" role="tablist" aria-label="Package tier filter">
        {TIER_TABS.map((tab) => {
          const active = tab.value === activeTier;
          return (
            <button
              key={tab.value}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => setTier(tab.value)}
              className={cn(
                "rounded-full border px-3.5 py-1.5 text-xs font-semibold transition-colors cursor-pointer",
                active
                  ? "border-slate-900 bg-slate-900 text-white"
                  : "border-slate-300 bg-white text-slate-700 hover:border-slate-400"
              )}
            >
              {tab.label}
            </button>
          );
        })}
      </div>

      <div className="mt-8 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {filtered.map((pkg) => (
          <article
            key={pkg.slug}
            className="flex flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm"
          >
            <div className="relative aspect-[16/9] bg-slate-100">
              <Image
                src={pkg.imageUrl}
                alt={pkg.name}
                fill
                sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                className="object-cover"
              />
              <div className="absolute left-3 top-3 flex gap-2">
                <Badge tone="amber">{PACKAGE_TIER_LABELS[pkg.tier]}</Badge>
                {pkg.inStock ? (
                  <Badge tone="emerald">In Stock</Badge>
                ) : (
                  <Badge tone="red">Supply on Request</Badge>
                )}
              </div>
            </div>

            <div className="flex flex-1 flex-col p-5">
              <div className="flex items-start justify-between gap-3">
                <h3 className="text-lg font-bold text-slate-900">{pkg.name}</h3>
                <p className="shrink-0 font-mono text-sm font-bold text-amber-700">
                  {formatNgn(pkg.priceNgn)}
                </p>
              </div>

              <div className="mt-3 flex flex-wrap gap-2 font-mono text-xs text-slate-700">
                {pkg.inverterKva > 0 && (
                  <span className="rounded-md bg-slate-100 px-2 py-1">{pkg.inverterKva} kVA</span>
                )}
                {pkg.batteryKwh > 0 && (
                  <span className="rounded-md bg-slate-100 px-2 py-1">
                    {pkg.batteryKwh} kWh LiFePO4
                  </span>
                )}
                {pkg.panelWatts > 0 && (
                  <span className="rounded-md bg-slate-100 px-2 py-1">
                    {(pkg.panelWatts / 1000).toFixed(1)} kWp PV
                  </span>
                )}
              </div>

              <p className="mt-3 text-sm leading-relaxed text-slate-600">{pkg.summary}</p>

              <ul className="mt-4 flex-1 space-y-2 text-sm text-slate-700">
                {pkg.highlights.map((item) => (
                  <li key={item} className="flex items-start gap-2">
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>

              <Link
                href={`/quote?package=${pkg.slug}`}
                className={buttonStyles("secondary", "md", "mt-5 w-full")}
              >
                Request This Package
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </article>
        ))}
      </div>

      {filtered.length === 0 && (
        <div className="mt-8 rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center">
          <p className="text-sm text-slate-600">
            No packages currently published in this tier. Contact us directly for a custom build.
          </p>
        </div>
      )}
    </div>
  );
}
