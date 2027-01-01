import { afterEach, describe, expect, it } from "vitest";
import { GET } from "@/app/api/health/route";

describe("GET /api/health", () => {
  const originalDbUrl = process.env.DATABASE_URL;

  afterEach(() => {
    if (originalDbUrl === undefined) {
      delete process.env.DATABASE_URL;
    } else {
      process.env.DATABASE_URL = originalDbUrl;
    }
  });

  it("returns 200 with ok status when DATABASE_URL is unset", async () => {
    delete process.env.DATABASE_URL;
    const response = await GET();
    expect(response.status).toBe(200);
    const body = await response.json();
    expect(body.status).toBe("ok");
    expect(body.db).toBe("unconfigured");
    expect(body.service).toBe("anyipowatech101-nig-ltd");
    expect(typeof body.timestamp).toBe("string");
  });
});
