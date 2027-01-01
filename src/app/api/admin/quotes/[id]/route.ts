import { NextRequest, NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { requireAdminApiSession } from "@/lib/auth";
import { updateQuote } from "@/lib/admin-store";

export const dynamic = "force-dynamic";

const patchSchema = z.object({
  status: z
    .enum(["NEW", "SURVEY_SCHEDULED", "QUOTED", "APPROVED", "IN_PROGRESS", "COMPLETED", "ARCHIVED"])
    .optional(),
  quotedAmountNgn: z.number().int().min(0).nullable().optional(),
  adminNotes: z.string().max(4000).optional(),
});

interface Params {
  params: Promise<{ id: string }>;
}

export async function PATCH(request: NextRequest, { params }: Params) {
  const session = await requireAdminApiSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { id } = await params;
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  const parsed = patchSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Validation failed" }, { status: 400 });
  }

  const ok = await updateQuote(id, parsed.data);
  if (!ok) return NextResponse.json({ error: "Quote not found" }, { status: 404 });

  revalidatePath("/admin/quotes");
  revalidatePath("/admin");
  revalidatePath("/track");
  return NextResponse.json({ ok: true });
}
