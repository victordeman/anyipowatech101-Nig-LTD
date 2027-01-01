import { NextRequest, NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { requireAdminApiSession } from "@/lib/auth";
import { createProject, updateProject } from "@/lib/admin-store";

export const dynamic = "force-dynamic";

const patchSchema = z.object({
  id: z.string().min(1),
  published: z.boolean().optional(),
  featured: z.boolean().optional(),
  title: z.string().min(2).max(200).optional(),
});

const createSchema = z.object({
  slug: z
    .string()
    .min(2)
    .max(120)
    .regex(/^[a-z0-9-]+$/, "Lowercase letters, numbers and hyphens only"),
  title: z.string().min(2).max(200),
  category: z.enum([
    "SOLAR_RESIDENTIAL",
    "SOLAR_COMMERCIAL",
    "INVERTER_STORAGE",
    "ELECTRICAL_ENGINEERING",
    "TRANSFORMER_HV",
    "LIGHTING_POP",
  ]),
  location: z.string().min(2).max(120),
  systemSize: z.string().min(1).max(80),
  summary: z.string().min(10).max(2000),
  challenge: z.string().min(5).max(2000),
  solution: z.string().min(5).max(2000),
  imageUrl: z.string().url().optional(),
  imageAlt: z.string().max(300).optional(),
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
  const ok = await updateProject(id, patch);
  if (!ok) {
    return NextResponse.json(
      { error: "Update failed — database is not configured or record not found." },
      { status: 400 }
    );
  }

  revalidatePath("/projects");
  revalidatePath("/");
  revalidatePath("/admin/projects");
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
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Validation failed", fields: parsed.error.flatten().fieldErrors },
      { status: 400 }
    );
  }

  const ok = await createProject(parsed.data);
  if (!ok) {
    return NextResponse.json(
      { error: "Create failed — database is not configured or slug already exists." },
      { status: 400 }
    );
  }

  revalidatePath("/projects");
  revalidatePath(`/projects/${parsed.data.slug}`);
  revalidatePath("/");
  revalidatePath("/admin/projects");
  return NextResponse.json({ ok: true });
}
