import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { MEDIA_MANIFEST, getMediaBySlug, HERO_MEDIA } from "@/lib/media";

describe("Curated media manifest", () => {
  it("contains all 31 approved company photos", () => {
    expect(MEDIA_MANIFEST.length).toBe(31);
  });

  it("resolves every manifest asset to an existing file on disk under public/", () => {
    const publicDir = path.join(process.cwd(), "public");
    let totalBytes = 0;

    for (const asset of MEDIA_MANIFEST) {
      const fullPath = path.join(publicDir, asset.url);
      expect(fs.existsSync(fullPath), `Missing file for ${asset.slug}: ${fullPath}`).toBe(true);
      totalBytes += fs.statSync(fullPath).size;
      expect(asset.width).toBeGreaterThan(0);
      expect(asset.height).toBeGreaterThan(0);
      expect(asset.blurDataURL.startsWith("data:image/webp;base64,")).toBe(true);
    }

    expect(totalBytes).toBeLessThan(6 * 1024 * 1024);
  });

  it("excludes the watermarked third-party image", () => {
    const slugs = MEDIA_MANIFEST.map((m) => m.slug);
    expect(slugs).not.toContain("gtx-global-energy");
    expect(MEDIA_MANIFEST.some((m) => m.url.includes("07.52.24.jpeg"))).toBe(false);
  });

  it("exposes HERO_MEDIA and lookup helper", () => {
    expect(HERO_MEDIA.slug).toBe("commercial-6x-parallel-power-room");
    expect(getMediaBySlug("large-ground-mount-solar-farm").category).toBe("solar-commercial");
  });
});
