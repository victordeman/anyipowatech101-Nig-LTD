import { beforeEach, describe, expect, it } from "vitest";
import { createSessionToken, verifyCredentials, verifySessionToken } from "@/lib/auth-core";

describe("auth credentials and session tokens", () => {
  beforeEach(() => {
    delete process.env.DATABASE_URL;
    delete process.env.ADMIN_PASSWORD_HASH;
    delete process.env.ADMIN_DEFAULT_PASSWORD;
    process.env.ADMIN_EMAIL = "admin@anyipowatech101.com";
  });

  it("accepts the default env-fallback admin credentials", async () => {
    const session = await verifyCredentials("admin@anyipowatech101.com", "Anyipowatech101!Admin");
    expect(session).not.toBeNull();
    expect(session?.role).toBe("ADMIN");
  });

  it("rejects wrong passwords and unknown emails", async () => {
    expect(await verifyCredentials("admin@anyipowatech101.com", "wrong-password")).toBeNull();
    expect(await verifyCredentials("intruder@example.com", "Anyipowatech101!Admin")).toBeNull();
  });

  it("is case-insensitive on email", async () => {
    const session = await verifyCredentials("ADMIN@anyipowatech101.com", "Anyipowatech101!Admin");
    expect(session).not.toBeNull();
  });

  it("signs and verifies session tokens round-trip", async () => {
    const token = await createSessionToken({
      sub: "u1",
      email: "admin@anyipowatech101.com",
      name: "Admin",
      role: "ADMIN",
    });
    const payload = await verifySessionToken(token);
    expect(payload?.sub).toBe("u1");
    expect(payload?.role).toBe("ADMIN");
  });

  it("rejects tampered tokens", async () => {
    const payload = await verifySessionToken("tampered.invalid.token");
    expect(payload).toBeNull();
  });
});
