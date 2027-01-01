"use client";

import * as React from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { MapPin } from "lucide-react";
import type { ProjectCategory } from "@prisma/client";
import type { PublicProject } from "@/lib/catalog";
import { PROJECT_CATEGORY_LABELS, cn } from "@/lib/company";
import { Badge } from "@/components/ui/Badge";

const CATEGORY_TABS: Array<{ value: "ALL" | ProjectCategory; label: string }> = [
  { value: "ALL", label: "All Projects" },
  { value: "SOLAR_RESIDENTIAL", label: "Residential Solar" },
  { value: "SOLAR_COMMERCIAL", label: "Commercial & Canopy Solar" },
  { value: "INVERTER_STORAGE", label: "Inverter & LiFePO4 Storage" },
  { value: "ELECTRICAL_ENGINEERING", label: "Electrical Engineering" },
  { value: "TRANSFORMER_HV", label: "Transformer & HV" },
  { value: "LIGHTING_POP", label: "POP & LED Lighting" },
];

export function ProjectsFilterGrid({ projects }: { projects: PublicProject[] }) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const paramCategory = searchParams.get("category");
  const activeCategory: "ALL" | ProjectCategory = CATEGORY_TABS.some(
    (t) => t.value === paramCategory
  )
    ? (paramCategory as ProjectCategory)
    : "ALL";

  const setCategory = React.useCallback(
    (value: string) => {
      const params = new URLSearchParams(searchParams.toString());
      if (value === "ALL") params.delete("category");
      else params.set("category", value);
      const qs = params.toString();
      router.replace(`/projects${qs ? `?${qs}` : ""}`, { scroll: false });
    },
    [router, searchParams]
  );

  const filtered =
    activeCategory === "ALL"
      ? projects
      : projects.filter((p) => p.category === activeCategory);

  return (
    <div>
      <div
        role="tablist"
        aria-label="Project category filter"
        className="flex flex-wrap gap-2"
      >
        {CATEGORY_TABS.map((tab) => {
          const active = tab.value === activeCategory;
          return (
            <button
              key={tab.value}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => setCategory(tab.value)}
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

      <p className="mt-4 text-sm text-slate-500">
        Showing <span className="font-semibold text-slate-900">{filtered.length}</span>{" "}
        {filtered.length === 1 ? "project" : "projects"}
      </p>

      <div className="mt-5 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {filtered.map((project) => {
          const cover = project.images[0];
          return (
            <Link
              key={project.slug}
              href={`/projects/${project.slug}`}
              className="group flex flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition-all hover:-translate-y-0.5 hover:shadow-md"
            >
              <div className="relative aspect-[4/3] bg-slate-100">
                {cover && (
                  <Image
                    src={cover.url}
                    alt={cover.alt}
                    fill
                    sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                    placeholder={cover.blurDataUrl ? "blur" : "empty"}
                    blurDataURL={cover.blurDataUrl ?? undefined}
                    className="object-cover transition-transform duration-300 group-hover:scale-105"
                  />
                )}
                <div className="absolute left-3 top-3">
                  <Badge tone="amber">{PROJECT_CATEGORY_LABELS[project.category]}</Badge>
                </div>
              </div>
              <div className="flex flex-1 flex-col p-5">
                <p className="font-mono text-xs font-semibold text-amber-700">
                  {project.systemSize}
                </p>
                <h3 className="mt-1.5 text-lg font-bold text-slate-900 group-hover:text-amber-700">
                  {project.title}
                </h3>
                <p className="mt-2 line-clamp-2 flex-1 text-sm text-slate-600">
                  {project.summary}
                </p>
                <p className="mt-3 flex items-center gap-1.5 text-xs text-slate-500">
                  <MapPin className="h-3.5 w-3.5" aria-hidden="true" />
                  {project.location}
                </p>
              </div>
            </Link>
          );
        })}
      </div>

      {filtered.length === 0 && (
        <div className="mt-8 rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center">
          <p className="text-sm text-slate-600">
            No published projects in this category yet. Browse all projects or check back soon.
          </p>
        </div>
      )}
    </div>
  );
}
