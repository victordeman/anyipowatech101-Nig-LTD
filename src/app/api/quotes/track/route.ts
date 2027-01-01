import { NextRequest, NextResponse } from "next/server";
import { checkRateLimit, lookupQuote, trackRequestSchema } from "@/lib/quotes";

export const dynamic = "force-dynamic";

export async function POST(request: NextRequest) {
  const ip =
    request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
    request.headers.get("x-real-ip") ||
    "unknown";
  // 4-digit phone verification is a weak factor — strictly throttle guessing.
  if (!checkRateLimit(`track-ip:${ip}`, 30, 15 * 60 * 1000)) {
    return NextResponse.json(
      { error: "Too many attempts. Please try again later." },
      { status: 429 }
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  const parsed = trackRequestSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Validation failed" }, { status: 400 });
  }

  const refKey = parsed.data.referenceCode.trim().toUpperCase();
  if (!checkRateLimit(`track-ref:${refKey}`, 8, 60 * 60 * 1000)) {
    return NextResponse.json(
      { error: "Too many attempts. Please try again later." },
      { status: 429 }
    );
  }

  const result = await lookupQuote(parsed.data.referenceCode, parsed.data.verification);
  if (!result) {
    // Deliberately generic: never reveal whether the reference or verification was wrong
    return NextResponse.json(
      { error: "No matching quote found. Check your reference code and phone/email." },
      { status: 404 }
    );
  }

  return NextResponse.json(result);
}
