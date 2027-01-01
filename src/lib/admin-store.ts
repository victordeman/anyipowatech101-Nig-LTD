import type { PackageTier, ProjectCategory, QuoteStatus } from "@prisma/client";
import { isDatabaseConfigured, prisma } from "@/lib/db";
import {
  SEED_PACKAGES,
  SEED_PROJECTS,
  SEED_TESTIMONIALS,
  resolveSeedProjectImages,
} from "@/data/seed-data";
import { getMediaBySlug } from "@/lib/media";

// ---------- Types ----------

export interface AdminQuoteRow {
  id: string;
  referenceCode: string;
  customerName: string;
  phone: string;
  email: string | null;
  state: string;
  city: string;
  serviceType: string;
  propertyType: string;
  estimatedLoadWatts: number | null;
  calculatorSnapshot: unknown;
  message: string | null;
  status: QuoteStatus;
  quotedAmountNgn: number | null;
  adminNotes: string | null;
  createdAt: string;
}

export interface AdminPackageRow {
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

export interface AdminProjectRow {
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
  imageCount: number;
}

export interface AdminTestimonialRow {
  id: string;
  clientName: string;
  roleOrLocation: string;
  quote: string;
  rating: number;
  published: boolean;
  sortOrder: number;
}

// ---------- Memory fallback store (shared with quotes module via globalThis) ----------

interface MemoryQuote {
  id: string;
  referenceCode: string;
  customerName: string;
  phone: string;
  email: string | null;
  state: string;
  city: string;
  serviceType: string;
  propertyType: string;
  estimatedLoadWatts: number | null;
  calculatorSnapshot: unknown;
  message: string | null;
  status: QuoteStatus;
  quotedAmountNgn: number | null;
  adminNotes: string | null;
  createdAt: Date;
}

const globalMemory = globalThis as unknown as { quoteMemoryStore?: Map<string, MemoryQuote> };

function memoryQuotes(): Map<string, MemoryQuote> {
  if (!globalMemory.quoteMemoryStore) globalMemory.quoteMemoryStore = new Map();
  return globalMemory.quoteMemoryStore;
}

function fallbackPackages(): AdminPackageRow[] {
  return SEED_PACKAGES.map((pkg, i) => ({
    id: `seed-pkg-${i + 1}`,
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

function fallbackProjects(): AdminProjectRow[] {
  return SEED_PROJECTS.map((p, i) => ({
    id: `seed-project-${i + 1}`,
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
    imageCount: p.imageSlugs.length,
  }));
}

function fallbackTestimonials(): AdminTestimonialRow[] {
  return SEED_TESTIMONIALS.map((t) => ({
    id: t.id,
    clientName: t.clientName,
    roleOrLocation: t.roleOrLocation,
    quote: t.quote,
    rating: t.rating,
    published: true,
    sortOrder: t.sortOrder,
  }));
}

// ---------- Quotes ----------

export async function listQuotes(statusFilter?: QuoteStatus): Promise<AdminQuoteRow[]> {
  if (isDatabaseConfigured()) {
    try {
      const rows = await prisma.quoteRequest.findMany({
        where: statusFilter ? { status: statusFilter } : {},
        orderBy: { createdAt: "desc" },
      });
      // Quotes written to memory during a DB outage must stay visible to staff:
      // merge any memory rows the database does not already hold.
      const dbRefs = new Set(rows.map((r) => r.referenceCode));
      const orphans = Array.from(memoryQuotes().values()).filter(
        (r) => !dbRefs.has(r.referenceCode) && (!statusFilter || r.status === statusFilter)
      );
      return [
        ...rows.map((r) => ({ ...r, createdAt: r.createdAt.toISOString() })),
        ...orphans.map((r) => ({ ...r, createdAt: r.createdAt.toISOString() })),
      ].sort((a, b) => Date.parse(b.createdAt) - Date.parse(a.createdAt));
    } catch (err) {
      console.error("DB quote list failed, using memory fallback:", err);
    }
  }

  const rows = Array.from(memoryQuotes().values())
    .filter((r) => (statusFilter ? r.status === statusFilter : true))
    .sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime())
    .map((r) => ({ ...r, createdAt: r.createdAt.toISOString() }));
  return rows;
}

export async function updateQuote(
  id: string,
  patch: { status?: QuoteStatus; quotedAmountNgn?: number | null; adminNotes?: string }
): Promise<boolean> {
  if (isDatabaseConfigured()) {
    try {
      await prisma.quoteRequest.update({
        where: { id },
        data: {
          ...(patch.status ? { status: patch.status } : {}),
          ...(patch.quotedAmountNgn !== undefined ? { quotedAmountNgn: patch.quotedAmountNgn } : {}),
          ...(patch.adminNotes !== undefined ? { adminNotes: patch.adminNotes } : {}),
        },
      });
      return true;
    } catch (err) {
      console.error("DB quote update failed, trying memory fallback:", err);
    }
  }

  for (const [, record] of memoryQuotes()) {
    if (record.id === id) {
      if (patch.status) record.status = patch.status;
      if (patch.quotedAmountNgn !== undefined) record.quotedAmountNgn = patch.quotedAmountNgn;
      if (patch.adminNotes !== undefined) record.adminNotes = patch.adminNotes;
      return true;
    }
  }
  return false;
}

export async function getQuoteCounts(): Promise<Record<string, number>> {
  const counts: Record<string, number> = {
    NEW: 0,
    SURVEY_SCHEDULED: 0,
    QUOTED: 0,
    APPROVED: 0,
    IN_PROGRESS: 0,
    COMPLETED: 0,
    ARCHIVED: 0,
    TOTAL: 0,
  };
  const rows = await listQuotes();
  for (const row of rows) {
    counts[row.status] = (counts[row.status] ?? 0) + 1;
    counts.TOTAL += 1;
  }
  return counts;
}

// ---------- Packages ----------

export async function listAdminPackages(): Promise<AdminPackageRow[]> {
  if (isDatabaseConfigured()) {
    try {
      const rows = await prisma.package.findMany({ orderBy: { sortOrder: "asc" } });
      // Successful queries are authoritative, even when empty — seeds only
      // apply when the database is unconfigured or unreachable.
      return rows;
    } catch (err) {
      console.error("DB package list failed, using seed fallback:", err);
    }
  }
  return fallbackPackages();
}

export async function updatePackage(
  id: string,
  patch: Partial<{
    name: string;
    priceNgn: number | null;
    inStock: boolean;
    featured: boolean;
    summary: string;
    sortOrder: number;
  }>
): Promise<boolean> {
  if (!isDatabaseConfigured()) return false;
  try {
    await prisma.package.update({ where: { id }, data: patch });
    return true;
  } catch (err) {
    console.error("Package update failed:", err);
    return false;
  }
}

// ---------- Projects ----------

export async function listAdminProjects(): Promise<AdminProjectRow[]> {
  if (isDatabaseConfigured()) {
    try {
      const rows = await prisma.project.findMany({
        include: { _count: { select: { images: true } } },
        orderBy: { completedAt: "desc" },
      });
      return rows.map((r) => ({
        id: r.id,
        slug: r.slug,
        title: r.title,
        category: r.category,
        location: r.location,
        systemSize: r.systemSize,
        summary: r.summary,
        challenge: r.challenge,
        solution: r.solution,
        featured: r.featured,
        published: r.published,
        imageCount: r._count.images,
      }));
    } catch (err) {
      console.error("DB project list failed, using seed fallback:", err);
    }
  }
  return fallbackProjects();
}

export async function updateProject(
  id: string,
  patch: Partial<{ published: boolean; featured: boolean; title: string }>
): Promise<boolean> {
  if (!isDatabaseConfigured()) return false;
  try {
    await prisma.project.update({ where: { id }, data: patch });
    return true;
  } catch (err) {
    console.error("Project update failed:", err);
    return false;
  }
}

export async function createProject(data: {
  slug: string;
  title: string;
  category: ProjectCategory;
  location: string;
  systemSize: string;
  summary: string;
  challenge: string;
  solution: string;
  imageUrl?: string;
  imageAlt?: string;
}): Promise<boolean> {
  if (!isDatabaseConfigured()) return false;
  try {
    const fallbackImg = resolveSeedProjectImages(["commercial-green-roof-array"])[0];
    await prisma.project.create({
      data: {
        slug: data.slug,
        title: data.title,
        category: data.category,
        location: data.location,
        systemSize: data.systemSize,
        summary: data.summary,
        challenge: data.challenge,
        solution: data.solution,
        published: true,
        images: {
          create: {
            url: data.imageUrl || fallbackImg.url,
            alt: data.imageAlt || data.title,
            width: 1200,
            height: 900,
            blurDataUrl: data.imageUrl ? null : fallbackImg.blurDataUrl,
            sortOrder: 0,
            isCover: true,
          },
        },
      },
    });
    return true;
  } catch (err) {
    console.error("Project create failed:", err);
    return false;
  }
}

// ---------- Testimonials ----------

export async function listAdminTestimonials(): Promise<AdminTestimonialRow[]> {
  if (isDatabaseConfigured()) {
    try {
      const rows = await prisma.testimonial.findMany({ orderBy: { sortOrder: "asc" } });
      return rows;
    } catch (err) {
      console.error("DB testimonial list failed, using seed fallback:", err);
    }
  }
  return fallbackTestimonials();
}

export async function updateTestimonial(
  id: string,
  patch: Partial<{ published: boolean; clientName: string; roleOrLocation: string; quote: string }>
): Promise<boolean> {
  if (!isDatabaseConfigured()) return false;
  try {
    await prisma.testimonial.update({ where: { id }, data: patch });
    return true;
  } catch (err) {
    console.error("Testimonial update failed:", err);
    return false;
  }
}

export async function createTestimonial(data: {
  clientName: string;
  roleOrLocation: string;
  quote: string;
  rating: number;
}): Promise<boolean> {
  if (!isDatabaseConfigured()) return false;
  try {
    await prisma.testimonial.create({ data: { ...data, published: true } });
    return true;
  } catch (err) {
    console.error("Testimonial create failed:", err);
    return false;
  }
}
