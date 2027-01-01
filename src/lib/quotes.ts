import { z } from "zod";
import type { QuoteStatus } from "@prisma/client";
import { isDatabaseConfigured, prisma } from "@/lib/db";

export const quoteSubmissionSchema = z.object({
  customerName: z.string().trim().min(2, "Name is required").max(120),
  phone: z
    .string()
    .trim()
    .min(7, "Enter a valid phone number")
    .max(20)
    .regex(/^[+\d][\d\s-]{6,19}$/, "Enter a valid Nigerian phone number"),
  email: z.string().trim().email("Enter a valid email").max(160).optional().or(z.literal("")),
  state: z.string().trim().min(2).max(60),
  city: z.string().trim().min(2).max(80),
  serviceType: z.string().trim().min(2).max(160),
  propertyType: z.string().trim().min(2).max(60),
  estimatedLoadWatts: z.number().int().min(0).max(1_000_000).optional(),
  calculatorSnapshot: z
    .object({
      inverterKva: z.number().optional(),
      batteryKwh: z.number().optional(),
      solarWatts: z.number().optional(),
    })
    .optional(),
  packageSlug: z.string().trim().max(120).optional(),
  message: z.string().trim().max(2000).optional(),
  honeypot: z.string().max(0).optional().or(z.literal("")),
});

export type QuoteSubmission = z.infer<typeof quoteSubmissionSchema>;

export const trackRequestSchema = z.object({
  referenceCode: z.string().trim().min(6).max(24),
  verification: z.string().trim().min(3).max(160),
});

export interface StoredQuote {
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
  createdAt: Date;
}

export function generateReferenceCode(now = new Date()): string {
  const year = now.getFullYear();
  const chars = "ABCDEFGHJKMNPQRSTUVWXYZ23456789";
  let suffix = "";
  for (let i = 0; i < 4; i++) {
    suffix += chars[Math.floor(Math.random() * chars.length)];
  }
  return `APW-${year}-${suffix}`;
}

// ---------- Fallback in-memory store (for environments without a database) ----------

type MemoryQuote = StoredQuote & { adminNotes: string | null };

const globalMemory = globalThis as unknown as { quoteMemoryStore?: Map<string, MemoryQuote> };

function memoryStore(): Map<string, MemoryQuote> {
  if (!globalMemory.quoteMemoryStore) {
    globalMemory.quoteMemoryStore = new Map();
  }
  return globalMemory.quoteMemoryStore;
}

function isUniqueViolation(err: unknown): boolean {
  return (
    typeof err === "object" &&
    err !== null &&
    "code" in err &&
    (err as { code?: string }).code === "P2002"
  );
}

/**
 * Persists a quote. Returns null when the reference code collides with an
 * existing quote — the caller must retry with a freshly generated code.
 */
export async function createQuote(
  submission: QuoteSubmission,
  referenceCode: string
): Promise<StoredQuote | null> {
  const base = {
    referenceCode,
    customerName: submission.customerName,
    phone: submission.phone,
    email: submission.email ? submission.email : null,
    state: submission.state,
    city: submission.city,
    serviceType: submission.serviceType,
    propertyType: submission.propertyType,
    estimatedLoadWatts: submission.estimatedLoadWatts ?? null,
    calculatorSnapshot: submission.calculatorSnapshot ?? null,
    message: submission.message ?? null,
  };

  if (isDatabaseConfigured()) {
    try {
      const created = await prisma.quoteRequest.create({
        data: {
          ...base,
          calculatorSnapshot: (submission.calculatorSnapshot ?? undefined) as never,
          ...(submission.packageSlug
            ? {
                recommendedPackage: {
                  connect: { slug: submission.packageSlug },
                },
              }
            : {}),
        },
      });
      return created;
    } catch (err) {
      if (isUniqueViolation(err)) {
        return null;
      }
      console.error("DB quote write failed, using memory fallback:", err);
    }
  }

  if (memoryStore().has(referenceCode)) {
    return null;
  }
  const record: MemoryQuote = {
    id: `mem-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
    ...base,
    status: "NEW",
    quotedAmountNgn: null,
    adminNotes: null,
    createdAt: new Date(),
  };
  memoryStore().set(referenceCode, record);
  return record;
}

export interface TrackResult {
  referenceCode: string;
  customerName: string;
  serviceType: string;
  status: QuoteStatus;
  quotedAmountNgn: number | null;
  createdAt: string;
}

export async function lookupQuote(
  referenceCode: string,
  verification: string
): Promise<TrackResult | null> {
  const normalizedRef = referenceCode.trim().toUpperCase();
  const verifyTrimmed = verification.trim();

  const matchesVerification = (phone: string, email: string | null) => {
    const verifyDigits = verifyTrimmed.replace(/\D/g, "");
    const phoneDigits = phone.replace(/\D/g, "");
    const phoneMatch =
      /^\d{4,15}$/.test(verifyDigits) && phoneDigits.slice(-4) === verifyDigits.slice(-4);
    const emailMatch =
      email != null && verifyTrimmed.toLowerCase() === email.toLowerCase() && verifyTrimmed.includes("@");
    return phoneMatch || emailMatch;
  };

  let record: MemoryQuote | null = null;

  if (isDatabaseConfigured()) {
    try {
      const row = await prisma.quoteRequest.findUnique({
        where: { referenceCode: normalizedRef },
      });
      if (row) {
        record = {
          id: row.id,
          referenceCode: row.referenceCode,
          customerName: row.customerName,
          phone: row.phone,
          email: row.email,
          state: row.state,
          city: row.city,
          serviceType: row.serviceType,
          propertyType: row.propertyType,
          estimatedLoadWatts: row.estimatedLoadWatts,
          calculatorSnapshot: row.calculatorSnapshot,
          message: row.message,
          status: row.status,
          quotedAmountNgn: row.quotedAmountNgn,
          adminNotes: row.adminNotes,
          createdAt: row.createdAt,
        };
      }
    } catch (err) {
      console.error("DB quote lookup failed, using memory fallback:", err);
    }
  }

  if (!record) {
    record = memoryStore().get(normalizedRef) ?? null;
  }

  if (!record) return null;
  if (!matchesVerification(record.phone, record.email)) return null;

  return {
    referenceCode: record.referenceCode,
    customerName: record.customerName,
    serviceType: record.serviceType,
    status: record.status,
    quotedAmountNgn: record.quotedAmountNgn,
    createdAt: record.createdAt.toISOString(),
  };
}

// ---------- Simple in-memory rate limiter ----------

const rateLimitMap = globalThis as unknown as { quoteRateLimit?: Map<string, number[]> };

export function checkRateLimit(key: string, limit = 5, windowMs = 15 * 60 * 1000): boolean {
  if (!rateLimitMap.quoteRateLimit) rateLimitMap.quoteRateLimit = new Map();
  const map = rateLimitMap.quoteRateLimit;
  const now = Date.now();
  const entries = (map.get(key) ?? []).filter((t) => now - t < windowMs);
  if (entries.length >= limit) {
    map.set(key, entries);
    return false;
  }
  entries.push(now);
  map.set(key, entries);
  return true;
}
