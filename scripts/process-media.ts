import fs from "node:fs";
import path from "node:path";
import sharp from "sharp";

export type MediaCategory =
  | "solar-residential"
  | "solar-commercial"
  | "solar-canopy"
  | "inverter-storage"
  | "equipment-supply"
  | "electrical-engineering"
  | "transformer-hv"
  | "lighting-pop"
  | "team";

interface SourceSpec {
  source: string;
  slug: string;
  targetRel: string;
  category: MediaCategory;
  alt: string;
  featured?: boolean;
  cropMode?: "trim-letterbox" | "crop-rooftop-tall";
}

const EXCLUDED_SOURCES = ["WhatsApp Image 2027-01-01 at 07.52.24.jpeg"];

const MEDIA_SPECS: SourceSpec[] = [
  {
    source: "WhatsApp Image 2027-01-01 at 07.52.17.jpeg",
    slug: "panel-staging-warehouse",
    targetRel: "team/panel-staging-warehouse.webp",
    category: "team",
    alt: "Anyipowatech101 engineer inspecting staged monocrystalline solar panels before rooftop deployment",
  },
  {
    source: "WhatsApp Image 2027-01-01 at 07.52.18.jpeg",
    slug: "lead-engineer-ppe-portrait",
    targetRel: "team/lead-engineer-ppe-portrait.webp",
    category: "team",
    alt: "Lead electrical and solar engineer in hard hat and high-visibility vest on site",
    featured: true,
  },
  {
    source: "WhatsApp Image 2027-01-01 at 07.52.22 (1).jpeg",
    slug: "residential-hybrid-lithium-01",
    targetRel: "inverters/residential-hybrid-lithium-01.webp",
    category: "inverter-storage",
    alt: "Residential hybrid inverter and floor-standing LiFePO4 lithium battery installation with AC protection box",
    featured: true,
  },
  {
    source: "WhatsApp Image 2027-01-01 at 07.52.22.jpeg",
    slug: "site-supervision-commercial-01",
    targetRel: "engineering/site-supervision-commercial-01.webp",
    category: "electrical-engineering",
    alt: "Commercial building electrical site inspection and supervision by Anyipowatech101 engineers",
  },
  {
    source: "WhatsApp Image 2027-01-01 at 07.52.23 (1).jpeg",
    slug: "cospower-wall-lithium-02",
    targetRel: "inverters/cospower-wall-lithium-02.webp",
    category: "inverter-storage",
    alt: "Wall-mounted Cospower hybrid inverter paired with compact lithium battery and breaker distribution unit",
  },
  {
    source: "WhatsApp Image 2027-01-01 at 07.52.23 (2).jpeg",
    slug: "slab-conduit-piping-team",
    targetRel: "engineering/slab-conduit-piping-team.webp",
    category: "electrical-engineering",
    alt: "Electrical engineering team reviewing structural blueprints during slab conduit piping installation",
    featured: true,
  },
  {
    source: "WhatsApp Image 2027-01-01 at 07.52.23 (3).jpeg",
    slug: "site-lead-inspection",
    targetRel: "team/site-lead-inspection.webp",
    category: "team",
    alt: "Site lead coordinating commercial electrical installation on active multi-storey construction site",
  },
  {
    source: "WhatsApp Image 2027-01-01 at 07.52.23 (4).jpeg",
    slug: "commercial-green-roof-array",
    targetRel: "solar/commercial-green-roof-array.webp",
    category: "solar-commercial",
    alt: "Installation crew deploying large-scale commercial solar PV array across a pitched green metal roof",
    featured: true,
  },
  {
    source: "WhatsApp Image 2027-01-01 at 07.52.23.jpeg",
    slug: "tubular-battery-inverter-site",
    targetRel: "inverters/tubular-battery-inverter-site.webp",
    category: "inverter-storage",
    alt: "Commissioned tubular battery bank and hybrid inverter backup power installation",
  },
  {
    source: "WhatsApp Image 2027-01-01 at 07.52.24 (1).jpeg",
    slug: "residential-pitched-tile-install",
    targetRel: "solar/residential-pitched-tile-install.webp",
    category: "solar-residential",
    alt: "Technician mounting high-efficiency solar panels onto a residential pitched tile roof",
    featured: true,
  },
  {
    source: "WhatsApp Image 2027-01-01 at 07.52.24 (2).jpeg",
    slug: "residential-corrugated-roof-01",
    targetRel: "solar/residential-corrugated-roof-01.webp",
    category: "solar-residential",
    alt: "Solar array assembly in progress on a residential corrugated iron roof",
  },
  {
    source: "WhatsApp Image 2027-01-01 at 07.52.24 (3).jpeg",
    slug: "multi-inverter-bank-green-wall",
    targetRel: "inverters/multi-inverter-bank-green-wall.webp",
    category: "inverter-storage",
    alt: "Multi-unit parallel hybrid inverter and floor-standing lithium battery bank in dedicated power room",
    featured: true,
  },
  {
    source: "WhatsApp Image 2027-01-01 at 07.52.26 (1).jpeg",
    slug: "steel-frame-ground-array-01",
    targetRel: "solar/steel-frame-ground-array-01.webp",
    category: "solar-canopy",
    alt: "Custom galvanized steel ground-mounted solar PV structure angled for optimal solar harvest",
    featured: true,
  },
  {
    source: "WhatsApp Image 2027-01-01 at 07.52.26.jpeg",
    slug: "roof-rail-mounting-progress",
    targetRel: "solar/roof-rail-mounting-progress.webp",
    category: "solar-residential",
    alt: "Aluminum mounting rail alignment and DC string cabling on residential roof",
  },
  {
    source: "WhatsApp Image 2027-01-01 at 07.52.27 (1).jpeg",
    slug: "multi-plane-residential-array",
    targetRel: "solar/multi-plane-residential-array.webp",
    category: "solar-residential",
    alt: "High-capacity multi-plane residential rooftop and canopy solar PV installation",
    featured: true,
  },
  {
    source: "WhatsApp Image 2027-01-01 at 07.52.27 (2).jpeg",
    slug: "lifepo4-batteries-new-stock",
    targetRel: "equipment/lifepo4-batteries-new-stock.webp",
    category: "equipment-supply",
    alt: "Brand new floor-standing LiFePO4 lithium battery units ready for residential and commercial dispatch",
  },
  {
    source: "WhatsApp Image 2027-01-01 at 07.52.27 (3).jpeg",
    slug: "commercial-6x-parallel-power-room",
    targetRel: "inverters/commercial-6x-parallel-power-room.webp",
    category: "inverter-storage",
    alt: "Flagship commercial solar power room with six parallel hybrid inverters, MPPT charge controllers, and high-capacity lithium battery bank",
    featured: true,
  },
  {
    source: "WhatsApp Image 2027-01-01 at 07.52.27 (4).jpeg",
    slug: "10kwh-48v-lifepo4-crates",
    targetRel: "equipment/10kwh-48v-lifepo4-crates.webp",
    category: "equipment-supply",
    alt: "Wholesale crates of 10kWh 48V Lithium Iron Phosphate (LiFePO4) battery systems in stock",
    featured: true,
  },
  {
    source: "WhatsApp Image 2027-01-01 at 07.52.27 (5).jpeg",
    slug: "residential-roof-array-overview",
    targetRel: "solar/residential-roof-array-overview.webp",
    category: "solar-residential",
    alt: "Completed residential rooftop solar array overlooking estate skyline",
  },
  {
    source: "WhatsApp Image 2027-01-01 at 07.52.27.jpeg",
    slug: "carport-canopy-solar-structure",
    targetRel: "solar/carport-canopy-solar-structure.webp",
    category: "solar-canopy",
    alt: "Elevated residential solar carport canopy providing shade and clean electricity",
    featured: true,
  },
  {
    source: "WhatsApp Image 2027-01-01 at 07.52.28 (1).jpeg",
    slug: "engineer-with-lithium-system",
    targetRel: "inverters/engineer-with-lithium-system.webp",
    category: "inverter-storage",
    alt: "Anyipowatech101 lead engineer commissioning an indoor hybrid inverter and lithium battery backup unit",
  },
  {
    source: "WhatsApp Image 2027-01-01 at 07.52.28 (2).jpeg",
    slug: "duplex-full-roof-solar-array",
    targetRel: "solar/duplex-full-roof-solar-array.webp",
    category: "solar-residential",
    alt: "Full-roof solar PV system installed on a modern Nigerian duplex residence",
    featured: true,
  },
  {
    source: "WhatsApp Image 2027-01-01 at 07.52.28 (3).jpeg",
    slug: "residential-inverter-commissioning",
    targetRel: "inverters/residential-inverter-commissioning.webp",
    category: "inverter-storage",
    alt: "Final testing and handover of a residential inverter and battery power system",
  },
  {
    source: "WhatsApp Image 2027-01-01 at 07.52.28 (4).jpeg",
    slug: "geometric-led-ceiling-hallway",
    targetRel: "lighting/geometric-led-ceiling-hallway.webp",
    category: "lighting-pop",
    alt: "Architectural recessed geometric linear LED ceiling lighting in a contemporary hallway",
    featured: true,
  },
  {
    source: "WhatsApp Image 2027-01-01 at 07.52.28.jpeg",
    slug: "compact-roof-array-cropped",
    targetRel: "solar/compact-roof-array-cropped.webp",
    category: "solar-residential",
    alt: "Compact residential solar panel installation on brown corrugated roof",
    cropMode: "crop-rooftop-tall",
  },
  {
    source: "WhatsApp Image 2027-01-01 at 07.52.29 (1).jpeg",
    slug: "solar-site-engineer-cropped",
    targetRel: "team/solar-site-engineer-cropped.webp",
    category: "team",
    alt: "Lead engineer on site beside newly mounted commercial solar panels",
    cropMode: "trim-letterbox",
  },
  {
    source: "WhatsApp Image 2027-01-01 at 07.52.29 (2).jpeg",
    slug: "hv-transformer-pole-servicing",
    targetRel: "engineering/hv-transformer-pole-servicing.webp",
    category: "transformer-hv",
    alt: "High-voltage distribution transformer and overhead pole line servicing by Anyipowatech101 electrical engineers",
    featured: true,
  },
  {
    source: "WhatsApp Image 2027-01-01 at 07.52.29 (3).jpeg",
    slug: "canopy-frame-fabrication-team",
    targetRel: "solar/canopy-frame-fabrication-team.webp",
    category: "solar-canopy",
    alt: "Field technicians fabricating and bolting a custom steel carport solar canopy structure",
  },
  {
    source: "WhatsApp Image 2027-01-01 at 07.52.29 (4).jpeg",
    slug: "commercial-5x-parallel-10-batteries",
    targetRel: "inverters/commercial-5x-parallel-10-batteries.webp",
    category: "inverter-storage",
    alt: "Commercial energy storage installation with five parallel hybrid inverters and ten floor-standing lithium batteries in an air-conditioned room",
    featured: true,
  },
  {
    source: "WhatsApp Image 2027-01-01 at 07.52.29.jpeg",
    slug: "modern-pop-led-geometric-ceiling",
    targetRel: "lighting/modern-pop-led-geometric-ceiling.webp",
    category: "lighting-pop",
    alt: "Modern POP ceiling with nested geometric LED light fixtures and perimeter strip illumination",
    featured: true,
  },
  {
    source: "WhatsApp Image 2027-01-01 at 07.52.30.jpeg",
    slug: "large-ground-mount-solar-farm",
    targetRel: "solar/large-ground-mount-solar-farm.webp",
    category: "solar-commercial",
    alt: "Large-scale ground-mounted commercial solar PV array engineered by Anyipowatech101 Nig LTD",
    featured: true,
  },
];

async function run() {
  const root = process.cwd();
  const sourceDir = path.join(root, "_sources", "ifeanyi");
  const outRoot = path.join(root, "public", "images");
  const manifestPath = path.join(root, "src", "data", "media-manifest.json");

  if (!fs.existsSync(sourceDir)) {
    throw new Error(`Source directory not found: ${sourceDir}`);
  }

  fs.mkdirSync(outRoot, { recursive: true });
  fs.mkdirSync(path.dirname(manifestPath), { recursive: true });

  const manifest: Array<{
    slug: string;
    url: string;
    category: MediaCategory;
    alt: string;
    width: number;
    height: number;
    blurDataURL: string;
    featured: boolean;
  }> = [];

  for (const spec of MEDIA_SPECS) {
    if (EXCLUDED_SOURCES.includes(spec.source)) {
      throw new Error(`Excluded watermark source referenced: ${spec.source}`);
    }

    const inputPath = path.join(sourceDir, spec.source);
    if (!fs.existsSync(inputPath)) {
      throw new Error(`Missing source file: ${inputPath}`);
    }

    const outPath = path.join(outRoot, spec.targetRel);
    fs.mkdirSync(path.dirname(outPath), { recursive: true });

    let pipeline = sharp(inputPath).rotate();

    if (spec.cropMode === "trim-letterbox") {
      pipeline = pipeline.trim({ threshold: 20 });
    } else if (spec.cropMode === "crop-rooftop-tall") {
      const meta = await sharp(inputPath).metadata();
      const w = meta.width ?? 486;
      const h = meta.height ?? 1080;
      const cropTop = Math.round(h * 0.25);
      const cropHeight = Math.min(Math.round(h * 0.52), h - cropTop);
      pipeline = pipeline.extract({
        left: 0,
        top: cropTop,
        width: w,
        height: cropHeight,
      });
    }

    const processedBuffer = await pipeline
      .resize({ width: 1600, height: 1600, fit: "inside", withoutEnlargement: true })
      .webp({ quality: 82 })
      .toBuffer();

    fs.writeFileSync(outPath, processedBuffer);

    const outMeta = await sharp(processedBuffer).metadata();
    const blurBuf = await sharp(processedBuffer)
      .resize(16)
      .webp({ quality: 40 })
      .toBuffer();

    manifest.push({
      slug: spec.slug,
      url: `/images/${spec.targetRel}`,
      category: spec.category,
      alt: spec.alt,
      width: outMeta.width ?? 800,
      height: outMeta.height ?? 600,
      blurDataURL: `data:image/webp;base64,${blurBuf.toString("base64")}`,
      featured: Boolean(spec.featured),
    });
  }

  fs.writeFileSync(manifestPath, JSON.stringify(manifest, null, 2) + "\n", "utf8");

  const totalBytes = manifest.reduce((acc, item) => {
    const stat = fs.statSync(path.join(root, "public", item.url));
    return acc + stat.size;
  }, 0);

  console.log(
    `Processed ${manifest.length} approved images (excluded ${EXCLUDED_SOURCES.length}). Total size: ${(
      totalBytes /
      (1024 * 1024)
    ).toFixed(2)} MB`
  );
}

run().catch((err) => {
  console.error(err);
  process.exit(1);
});
