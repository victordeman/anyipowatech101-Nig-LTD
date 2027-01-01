import { SignJWT, jwtVerify } from "jose";
import bcrypt from "bcryptjs";
import { isDatabaseConfigured, prisma } from "@/lib/db";

export const SESSION_COOKIE = "apw_session";
export const SESSION_MAX_AGE = 60 * 60 * 12; // 12 hours

function getSecret(): Uint8Array {
  const secret = process.env.AUTH_SECRET;
  if (!secret) {
    if (process.env.NODE_ENV === "production") {
      // Fail closed: without a configured secret no session may be trusted
      // and no login may be issued in production.
      throw new Error("AUTH_SECRET is not configured");
    }
    return new TextEncoder().encode("dev-only-insecure-secret-change-in-production");
  }
  return new TextEncoder().encode(secret);
}

export interface SessionPayload {
  sub: string;
  email: string;
  name: string;
  role: "ADMIN" | "STAFF";
}

export async function createSessionToken(payload: SessionPayload): Promise<string> {
  return new SignJWT({ email: payload.email, name: payload.name, role: payload.role })
    .setProtectedHeader({ alg: "HS256" })
    .setSubject(payload.sub)
    .setIssuedAt()
    .setExpirationTime(`${SESSION_MAX_AGE}s`)
    .sign(getSecret());
}

export async function verifySessionToken(token: string): Promise<SessionPayload | null> {
  try {
    const { payload } = await jwtVerify(token, getSecret());
    return {
      sub: String(payload.sub),
      email: String(payload.email),
      name: String(payload.name),
      role: payload.role === "STAFF" ? "STAFF" : "ADMIN",
    };
  } catch {
    return null;
  }
}

export async function verifyCredentials(
  email: string,
  password: string
): Promise<SessionPayload | null> {
  const normalizedEmail = email.trim().toLowerCase();

  // 1. Database-backed users (production path)
  if (isDatabaseConfigured()) {
    try {
      const user = await prisma.user.findUnique({ where: { email: normalizedEmail } });
      if (user && (await bcrypt.compare(password, user.passwordHash))) {
        return { sub: user.id, email: user.email, name: user.name, role: user.role };
      }
    } catch (err) {
      console.error("DB auth lookup failed, using env fallback:", err);
    }
  }

  // 2. Environment fallback (local dev / preview without DB)
  const fallbackEmail = (process.env.ADMIN_EMAIL || "admin@anyipowatech101.com").toLowerCase();
  if (normalizedEmail !== fallbackEmail) return null;

  const hash = process.env.ADMIN_PASSWORD_HASH;
  if (hash && hash.startsWith("$2")) {
    if (await bcrypt.compare(password, hash)) {
      return { sub: "env-admin", email: fallbackEmail, name: "Anyipowatech101 Admin", role: "ADMIN" };
    }
    return null;
  }

  const configuredPassword = process.env.ADMIN_DEFAULT_PASSWORD;
  if (configuredPassword) {
    if (password === configuredPassword) {
      return { sub: "env-admin", email: fallbackEmail, name: "Anyipowatech101 Admin", role: "ADMIN" };
    }
    return null;
  }

  // Documented default password is a local-development convenience only.
  // In production, staff access requires a database user, ADMIN_PASSWORD_HASH,
  // or an explicit ADMIN_DEFAULT_PASSWORD — never a public default.
  if (process.env.NODE_ENV !== "production" && password === "Anyipowatech101!Admin") {
    return { sub: "env-admin", email: fallbackEmail, name: "Anyipowatech101 Admin", role: "ADMIN" };
  }
  return null;
}
