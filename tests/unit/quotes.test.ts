import { beforeEach, describe, expect, it } from "vitest";
import {
  checkRateLimit,
  createQuote,
  generateReferenceCode,
  lookupQuote,
  quoteSubmissionSchema,
} from "@/lib/quotes";

const VALID_SUBMISSION = {
  customerName: "Chinedu Okafor",
  phone: "08031234567",
  email: "chinedu@example.com",
  state: "Enugu",
  city: "Enugu",
  serviceType: "Residential Solar & Inverter System",
  propertyType: "Duplex / Detached Home",
  message: "Need 24/7 power",
  honeypot: "",
};

describe("quoteSubmissionSchema", () => {
  it("accepts a valid submission", () => {
    const parsed = quoteSubmissionSchema.safeParse(VALID_SUBMISSION);
    expect(parsed.success).toBe(true);
  });

  it("rejects invalid phone numbers", () => {
    const parsed = quoteSubmissionSchema.safeParse({ ...VALID_SUBMISSION, phone: "abc" });
    expect(parsed.success).toBe(false);
  });

  it("rejects missing required fields", () => {
    const parsed = quoteSubmissionSchema.safeParse({ ...VALID_SUBMISSION, customerName: "" });
    expect(parsed.success).toBe(false);
  });
});

describe("generateReferenceCode", () => {
  it("matches APW-YYYY-XXXX format with unambiguous characters", () => {
    const ref = generateReferenceCode(new Date("2027-01-01"));
    expect(ref).toMatch(/^APW-2027-[A-Z2-9]{4}$/);
    const suffix = ref.split("-")[2];
    expect(suffix).not.toMatch(/[01IO]/);
  });
});

describe("quote creation and tracking (memory fallback)", () => {
  beforeEach(() => {
    delete process.env.DATABASE_URL;
  });

  it("creates a quote and looks it up with phone digits", async () => {
    const ref = "APW-2027-TST1";
    await createQuote(VALID_SUBMISSION, ref);

    const result = await lookupQuote(ref, "4567");
    expect(result).not.toBeNull();
    expect(result?.customerName).toBe("Chinedu Okafor");
    expect(result?.status).toBe("NEW");
  });

  it("looks up a quote with matching email", async () => {
    const ref = "APW-2027-TST2";
    await createQuote(VALID_SUBMISSION, ref);
    const result = await lookupQuote(ref, "chinedu@example.com");
    expect(result).not.toBeNull();
  });

  it("rejects wrong verification without leaking existence", async () => {
    const ref = "APW-2027-TST3";
    await createQuote(VALID_SUBMISSION, ref);
    const result = await lookupQuote(ref, "9999");
    expect(result).toBeNull();
  });

  it("never returns adminNotes or internal data in track result", async () => {
    const ref = "APW-2027-TST4";
    await createQuote(VALID_SUBMISSION, ref);
    const result = await lookupQuote(ref, "4567");
    expect(result).not.toBeNull();
    expect(JSON.stringify(result)).not.toContain("adminNotes");
    expect(result && "phone" in result).toBe(false);
  });
});

describe("checkRateLimit", () => {
  it("allows up to the limit and then blocks", () => {
    const key = `test:${Date.now()}`;
    for (let i = 0; i < 5; i++) {
      expect(checkRateLimit(key, 5, 60000)).toBe(true);
    }
    expect(checkRateLimit(key, 5, 60000)).toBe(false);
  });
});
