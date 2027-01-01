import { z } from "zod";
import rawManifest from "@/data/media-manifest.json";

export const mediaCategorySchema = z.enum([
  "solar-residential",
  "solar-commercial",
  "solar-canopy",
  "inverter-storage",
  "equipment-supply",
  "electrical-engineering",
  "transformer-hv",
  "lighting-pop",
  "team",
]);

export type MediaCategory = z.infer<typeof mediaCategorySchema>;

export const mediaAssetSchema = z.object({
  slug: z.string().min(1),
  url: z.string().startsWith("/images/"),
  category: mediaCategorySchema,
  alt: z.string().min(5),
  width: z.number().int().positive(),
  height: z.number().int().positive(),
  blurDataURL: z.string().startsWith("data:image/webp;base64,"),
  featured: z.boolean(),
});

export type MediaAsset = z.infer<typeof mediaAssetSchema>;

export const MEDIA_MANIFEST: MediaAsset[] = z.array(mediaAssetSchema).parse(rawManifest);

const MEDIA_BY_SLUG = new Map<string, MediaAsset>(
  MEDIA_MANIFEST.map((asset) => [asset.slug, asset])
);

export function getMediaBySlug(slug: string): MediaAsset {
  const asset = MEDIA_BY_SLUG.get(slug);
  if (!asset) {
    throw new Error(`Unknown media slug: ${slug}`);
  }
  return asset;
}

export function getMediaByCategory(category: MediaCategory): MediaAsset[] {
  return MEDIA_MANIFEST.filter((asset) => asset.category === category);
}

export const HERO_MEDIA = getMediaBySlug("commercial-6x-parallel-power-room");
export const GALLERY_MEDIA = MEDIA_MANIFEST.filter((asset) => asset.featured);
