import { NextRequest, NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { requireAdminApiSession } from "@/lib/auth";
import { updatePackage } from "@/lib/admin-store";

export const dynamic = "force-dynamic";

const patchSchema = z.object({
  id: z.string().min(1),
  name: z.string().min(2).max(160).optional(),
  priceNgn: z.number().int().min(0).nullable().optional(),
  inStock: z.boolean().optional(),
  featured: z.boolean().optional(),
  summary: z.string().max(2000).optional(),
  sortOrder: z.number().int().optional(),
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
  if (!parsed.success) {
    return NextResponse.json({ error: "Validation failed" }, { status: 400 });
  }

  const { id, ...patch } = parsed.data;
  const ok = await updatePackage(id, patch);
  if (!ok) {
    return NextResponse.json(
      { error: "Update failed — database is not configured or record not found." },
      { status: 400 }
    );
  }

  revalidatePath("/packages");
  revalidatePath("/");
  revalidatePath("/admin/packages");
  return NextResponse.json({ ok: true });
}
