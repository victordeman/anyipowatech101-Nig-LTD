import { NextRequest, NextResponse } from "next/server";
import { lookupQuote, trackRequestSchema } from "@/lib/quotes";

export const dynamic = "force-dynamic";

export async function POST(request: NextRequest) {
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
