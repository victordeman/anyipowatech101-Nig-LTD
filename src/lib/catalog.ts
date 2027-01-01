import type { PackageTier, ProjectCategory } from "@prisma/client";
import { isDatabaseConfigured, prisma } from "@/lib/db";
import { getMediaBySlug } from "@/lib/media";
import {
  SEED_PACKAGES,
  SEED_PROJECTS,
  SEED_TESTIMONIALS,
  resolveSeedProjectImages,
} from "@/data/seed-data";

export interface PublicProjectImage {
  id: string;
  url: string;
  alt: string;
  width: number;
  height: number;
  blurDataUrl: string | null;
  sortOrder: number;
  isCover: boolean;
}

export interface PublicProject {
  id: string;
  slug: string;
  title: string;
  category: ProjectCategory;
  location: string;
  systemSize: string;
  summary: string;
  challenge: string;
  solution: string;
  featured: boolean;
  published: boolean;
  completedAt: Date | null;
  images: PublicProjectImage[];
}

export interface PublicPackage {
  id: string;
  slug: string;
  name: string;
  tier: PackageTier;
  inverterKva: number;
  batteryKwh: number;
  panelWatts: number;
  priceNgn: number | null;
  summary: string;
  highlights: string[];
  imageUrl: string;
  inStock: boolean;
  featured: boolean;
  sortOrder: number;
}

export interface PublicTestimonial {
  id: string;
  clientName: string;
  roleOrLocation: string;
  quote: string;
  rating: number;
}

function getFallbackProjects(): PublicProject[] {
  return SEED_PROJECTS.map((p, idx) => ({
    id: `seed-project-${idx + 1}`,
    slug: p.slug,
    title: p.title,
    category: p.category,
    location: p.location,
    systemSize: p.systemSize,
    summary: p.summary,
    challenge: p.challenge,
    solution: p.solution,
    featured: p.featured,
    published: p.published,
    completedAt: new Date(p.completedAt),
    images: resolveSeedProjectImages(p.imageSlugs).map((img, i) => ({
      id: `seed-img-${idx + 1}-${i + 1}`,
      ...img,
    })),
  }));
}

function getFallbackPackages(): PublicPackage[] {
  return SEED_PACKAGES.map((pkg, idx) => ({
    id: `seed-pkg-${idx + 1}`,
    slug: pkg.slug,
    name: pkg.name,
    tier: pkg.tier,
    inverterKva: pkg.inverterKva,
    batteryKwh: pkg.batteryKwh,
    panelWatts: pkg.panelWatts,
    priceNgn: pkg.priceNgn,
    summary: pkg.summary,
    highlights: pkg.highlights,
    imageUrl: getMediaBySlug(pkg.imageSlug).url,
    inStock: pkg.inStock,
    featured: pkg.featured,
    sortOrder: pkg.sortOrder,
  }));
}

export async function getPublishedProjects(options?: {
  category?: ProjectCategory;
  featuredOnly?: boolean;
  limit?: number;
}): Promise<PublicProject[]> {
  if (isDatabaseConfigured()) {
    try {
      const rows = await prisma.project.findMany({
        where: {
          published: true,
          ...(options?.category ? { category: options.category } : {}),
          ...(options?.featuredOnly ? { featured: true } : {}),
        },
        include: {
          images: { orderBy: { sortOrder: "asc" } },
        },
        orderBy: [{ featured: "desc" }, { completedAt: "desc" }],
        take: options?.limit,
      });
      // A successful query is authoritative — even when empty. Staff publishing
      // controls must never be overridden by seed content. Seeds apply only when
      // the database is unconfigured or unreachable (throwing path).
      return rows;
    } catch {
      // Fallback to curated seed dataset if DB is unreachable or unmigrated
    }
  }

  let list = getFallbackProjects().filter((p) => p.published);
  if (options?.category) list = list.filter((p) => p.category === options.category);
  if (options?.featuredOnly) list = list.filter((p) => p.featured);
  if (options?.limit) list = list.slice(0, options.limit);
  return list;
}

export async function getProjectBySlug(slug: string): Promise<PublicProject | null> {
  if (isDatabaseConfigured()) {
    try {
      const row = await prisma.project.findFirst({
        where: { slug, published: true },
        include: { images: { orderBy: { sortOrder: "asc" } } },
      });
      return row;
    } catch {
      // Fallback below
    }
  }

  return getFallbackProjects().find((p) => p.slug === slug && p.published) ?? null;
}

export async function getPackages(options?: {
  tier?: PackageTier;
  featuredOnly?: boolean;
}): Promise<PublicPackage[]> {
  if (isDatabaseConfigured()) {
    try {
      const rows = await prisma.package.findMany({
        where: {
          ...(options?.tier ? { tier: options.tier } : {}),
          ...(options?.featuredOnly ? { featured: true } : {}),
        },
        orderBy: { sortOrder: "asc" },
      });
      return rows;
    } catch {
      // Fallback below
    }
  }

  let list = getFallbackPackages();
  if (options?.tier) list = list.filter((p) => p.tier === options.tier);
  if (options?.featuredOnly) list = list.filter((p) => p.featured);
  return list;
}

export async function getPublishedTestimonials(): Promise<PublicTestimonial[]> {
  if (isDatabaseConfigured()) {
    try {
      const rows = await prisma.testimonial.findMany({
        where: { published: true },
        orderBy: { sortOrder: "asc" },
      });
      return rows;
    } catch {
      // Fallback below
    }
  }

  return SEED_TESTIMONIALS.map((t) => ({
    id: t.id,
    clientName: t.clientName,
    roleOrLocation: t.roleOrLocation,
    quote: t.quote,
    rating: t.rating,
  }));
}
