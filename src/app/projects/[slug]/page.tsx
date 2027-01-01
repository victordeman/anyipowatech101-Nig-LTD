import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowRight, CalendarDays, MapPin, Wrench } from "lucide-react";
import { getProjectBySlug, getPublishedProjects } from "@/lib/catalog";
import { PROJECT_CATEGORY_LABELS } from "@/lib/company";
import { Badge } from "@/components/ui/Badge";
import { buttonStyles } from "@/components/ui/Button";
import { ProjectGalleryLightbox } from "@/components/projects/ProjectGalleryLightbox";

export const revalidate = 60;

interface Params {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { slug } = await params;
  const project = await getProjectBySlug(slug);
  if (!project) return { title: "Project Not Found" };
  return {
    title: project.title,
    description: project.summary,
    openGraph: {
      images: project.images[0] ? [{ url: project.images[0].url }] : undefined,
    },
  };
}

export async function generateStaticParams() {
  const projects = await getPublishedProjects();
  return projects.map((p) => ({ slug: p.slug }));
}

export default async function ProjectDetailPage({ params }: Params) {
  const { slug } = await params;
  const project = await getProjectBySlug(slug);
  if (!project) notFound();

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      <Link
        href="/projects"
        className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-slate-950"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to Projects
      </Link>

      <div className="mt-6 grid gap-10 lg:grid-cols-12">
        <div className="lg:col-span-8">
          <div className="flex flex-wrap items-center gap-2">
            <Badge tone="amber">{PROJECT_CATEGORY_LABELS[project.category]}</Badge>
            {project.completedAt && (
              <span className="inline-flex items-center gap-1.5 text-xs text-slate-500">
                <CalendarDays className="h-3.5 w-3.5" />
                Commissioned{" "}
                {project.completedAt.toLocaleDateString("en-NG", {
                  month: "long",
                  year: "numeric",
                })}
              </span>
            )}
          </div>

          <h1 className="mt-3 text-2xl font-extrabold tracking-tight text-slate-950 sm:text-4xl">
            {project.title}
          </h1>
          <p className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 font-mono text-sm font-semibold text-amber-700">
            <span className="inline-flex items-center gap-1.5">
              <Wrench className="h-4 w-4" />
              {project.systemSize}
            </span>
            <span className="inline-flex items-center gap-1.5 text-slate-600">
              <MapPin className="h-4 w-4" />
              {project.location}
            </span>
          </p>

          <p className="mt-5 text-base leading-relaxed text-slate-700">{project.summary}</p>

          <div className="mt-8 grid gap-5 sm:grid-cols-2">
            <div className="rounded-2xl border border-slate-200 bg-white p-5">
              <h2 className="text-xs font-bold uppercase tracking-widest text-slate-500">
                The Challenge
              </h2>
              <p className="mt-2.5 text-sm leading-relaxed text-slate-700">
                {project.challenge}
              </p>
            </div>
            <div className="rounded-2xl border border-slate-200 bg-white p-5">
              <h2 className="text-xs font-bold uppercase tracking-widest text-amber-700">
                Our Engineered Solution
              </h2>
              <p className="mt-2.5 text-sm leading-relaxed text-slate-700">
                {project.solution}
              </p>
            </div>
          </div>

          <h2 className="mt-10 text-lg font-bold text-slate-950">Project Gallery</h2>
          <div className="mt-4">
            <ProjectGalleryLightbox images={project.images} />
          </div>
        </div>

        <aside className="lg:col-span-4">
          <div className="sticky top-20 rounded-2xl border border-amber-200 bg-amber-50 p-6">
            <h2 className="text-lg font-bold text-slate-950">Want a Similar System?</h2>
            <p className="mt-2 text-sm text-slate-700">
              Get your exact inverter kVA, battery kWh, and solar array sized for your property —
              then book a site survey anywhere in Nigeria.
            </p>
            <div className="mt-5 flex flex-col gap-2.5">
              <Link href="/calculator" className={buttonStyles("primary", "md", "w-full")}>
                Size My System
              </Link>
              <Link
                href={`/quote?service=Similar project: ${project.title}`}
                className={buttonStyles("secondary", "md", "w-full")}
              >
                Request a Similar Quote
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}
