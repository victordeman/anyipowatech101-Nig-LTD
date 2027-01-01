import { NextRequest, NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { requireAdminApiSession } from "@/lib/auth";
import { createTestimonial, updateTestimonial } from "@/lib/admin-store";

export const dynamic = "force-dynamic";

const patchSchema = z.object({
  id: z.string().min(1),
  published: z.boolean().optional(),
  clientName: z.string().min(2).max(120).optional(),
  roleOrLocation: z.string().max(160).optional(),
  quote: z.string().max(1000).optional(),
});

const createSchema = z.object({
  clientName: z.string().min(2).max(120),
  roleOrLocation: z.string().min(2).max(160),
  quote: z.string().min(5).max(1000),
  rating: z.number().int().min(1).max(5).default(5),
});

export async function PATCH(request: NextRequest) {
  const session = await requireAdminApiSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  const parsed = patchSchema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ error: "Validation failed" }, { status: 400 });

  const { id, ...patch } = parsed.data;
  const ok = await updateTestimonial(id, patch);
  if (!ok) {
    return NextResponse.json(
      { error: "Update failed — database is not configured or record not found." },
      { status: 400 }
    );
  }

  revalidatePath("/");
  revalidatePath("/admin/testimonials");
  return NextResponse.json({ ok: true });
}

export async function POST(request: NextRequest) {
  const session = await requireAdminApiSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  const parsed = createSchema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ error: "Validation failed" }, { status: 400 });

  const ok = await createTestimonial(parsed.data);
  if (!ok) {
    return NextResponse.json(
      { error: "Create failed — database is not configured." },
      { status: 400 }
    );
  }

  revalidatePath("/");
  revalidatePath("/admin/testimonials");
  return NextResponse.json({ ok: true });
}
