import type { Metadata } from "next";
import { Suspense } from "react";
import { getPublishedProjects } from "@/lib/catalog";
import { ProjectsFilterGrid } from "@/components/projects/ProjectsFilterGrid";
import { SectionHeading } from "@/components/ui/SectionHeading";

export const metadata: Metadata = {
  title: "Projects",
  description:
    "Browse completed solar PV, parallel inverter power room, electrical conduit, transformer servicing, and architectural LED lighting projects by Anyipowatech101 Nig LTD.",
};

export const revalidate = 60;

export default async function ProjectsPage() {
  const projects = await getPublishedProjects();

  return (
    <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
      <SectionHeading
        eyebrow="Completed Work"
        title="Solar, Storage & Electrical Engineering Portfolio"
        description="Every photo in this portfolio was captured by our own crew on real Nigerian job sites — no stock imagery."
      />

      <div className="mt-10">
        <Suspense fallback={<p className="text-sm text-slate-500">Loading projects…</p>}>
          <ProjectsFilterGrid projects={projects} />
        </Suspense>
      </div>
    </div>
  );
}
