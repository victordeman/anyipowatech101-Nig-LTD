import { NextRequest, NextResponse } from "next/server";
import {
  checkRateLimit,
  createQuote,
  generateReferenceCode,
  quoteSubmissionSchema,
} from "@/lib/quotes";
import { buildWhatsAppUrl, COMPANY } from "@/lib/company";

export const dynamic = "force-dynamic";

async function notifyQuoteEmail(quote: {
  referenceCode: string;
  customerName: string;
  phone: string;
  serviceType: string;
  state: string;
  city: string;
}) {
  const apiKey = process.env.RESEND_API_KEY;
  const notifyEmail = process.env.NOTIFY_EMAIL;
  if (!apiKey || !notifyEmail) return;
  try {
    const { Resend } = await import("resend");
    const resend = new Resend(apiKey);
    await resend.emails.send({
      from: "Anyipowatech101 Platform <no-reply@anyipowatech101.com>",
      to: notifyEmail,
      subject: `New Quote Request ${quote.referenceCode} — ${quote.serviceType}`,
      text: [
        `Reference: ${quote.referenceCode}`,
        `Customer: ${quote.customerName}`,
        `Phone: ${quote.phone}`,
        `Service: ${quote.serviceType}`,
        `Location: ${quote.city}, ${quote.state}`,
      ].join("\n"),
    });
  } catch (err) {
    console.error("Resend notification failed (non-blocking):", err);
  }
}

export async function POST(request: NextRequest) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  const parsed = quoteSubmissionSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      {
        error: "Validation failed",
        fields: parsed.error.flatten().fieldErrors,
      },
      { status: 400 }
    );
  }

  const data = parsed.data;

  // Honeypot: silently accept but do not persist
  if (data.honeypot && data.honeypot.length > 0) {
    return NextResponse.json({ referenceCode: generateReferenceCode(), ok: true });
  }

  const ip =
    request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
    request.headers.get("x-real-ip") ||
    "unknown";
  if (!checkRateLimit(`quote:${ip}`)) {
    return NextResponse.json(
      { error: "Too many requests. Please try again later or reach us on WhatsApp." },
      { status: 429 }
    );
  }

  // Generate a unique reference; retry on the rare collision rather than
  // overwriting or misattributing another customer's quote.
  let referenceCode: string | null = null;
  for (let attempt = 0; attempt < 5; attempt++) {
    const candidate = generateReferenceCode();
    const stored = await createQuote(data, candidate);
    if (stored) {
      referenceCode = stored.referenceCode;
      break;
    }
  }
  if (!referenceCode) {
    return NextResponse.json(
      { error: "Could not allocate a reference code. Please try again." },
      { status: 500 }
    );
  }

  void notifyQuoteEmail({
    referenceCode,
    customerName: data.customerName,
    phone: data.phone,
    serviceType: data.serviceType,
    state: data.state,
    city: data.city,
  });

  const whatsappUrl = buildWhatsAppUrl(
    `Hello ${COMPANY.name}, I just submitted a quote request with reference ${referenceCode} for: ${data.serviceType}. My name is ${data.customerName}.`
  );

  return NextResponse.json({ referenceCode, whatsappUrl, ok: true });
}
