import { NextResponse } from "next/server";
import { isDatabaseConfigured, prisma } from "@/lib/db";

export const dynamic = "force-dynamic";

export async function GET() {
  let dbStatus: "ok" | "unconfigured" | "error" = "unconfigured";

  if (isDatabaseConfigured()) {
    try {
      await prisma.$queryRaw`SELECT 1`;
      dbStatus = "ok";
    } catch {
      dbStatus = "error";
    }
  }

  const ok = dbStatus !== "error";

  return NextResponse.json(
    {
      status: ok ? "ok" : "degraded",
      service: "anyipowatech101-nig-ltd",
      db: dbStatus,
      timestamp: new Date().toISOString(),
    },
    { status: ok ? 200 : 503 }
  );
}
