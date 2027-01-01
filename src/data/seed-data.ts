import type { PackageTier, ProjectCategory } from "@prisma/client";
import { getMediaBySlug } from "@/lib/media";

export interface SeedProject {
  slug: string;
  title: string;
  category: ProjectCategory;
  location: string;
  systemSize: string;
  summary: string;
  challenge: string;
  solution: string;
  featured: boolean;
  published: boolean;
  completedAt: string;
  imageSlugs: string[];
}

export interface SeedPackage {
  slug: string;
  name: string;
  tier: PackageTier;
  inverterKva: number;
  batteryKwh: number;
  panelWatts: number;
  priceNgn: number | null;
  summary: string;
  highlights: string[];
  imageSlug: string;
  inStock: boolean;
  featured: boolean;
  sortOrder: number;
}

export interface SeedTestimonial {
  id: string;
  clientName: string;
  roleOrLocation: string;
  quote: string;
  rating: number;
  projectSlug?: string;
  sortOrder: number;
}

export const SEED_PROJECTS: SeedProject[] = [
  {
    slug: "commercial-6x-parallel-power-room",
    title: "6-Unit Parallel Commercial Hybrid Power Room",
    category: "INVERTER_STORAGE",
    location: "Lagos, Nigeria",
    systemSize: "60kVA Parallel / 80kWh+ LiFePO4",
    summary:
      "Dedicated air-conditioned commercial power room engineered with six synchronized hybrid inverters, independent MPPT charge controllers, and a modular floor-standing LiFePO4 battery bank.",
    challenge:
      "High daily diesel generator costs and voltage instability were disrupting commercial operations and sensitive equipment.",
    solution:
      "Designed a balanced 3-phase parallel hybrid inverter bank with dedicated DC bus protection, active cooling, and seamless grid/solar/battery failover.",
    featured: true,
    published: true,
    completedAt: "2026-10-15",
    imageSlugs: [
      "commercial-6x-parallel-power-room",
      "commercial-5x-parallel-10-batteries",
      "multi-inverter-bank-green-wall",
    ],
  },
  {
    slug: "commercial-5x-parallel-10-battery-bank",
    title: "5x Parallel Inverter & 10-Unit LiFePO4 Storage Facility",
    category: "INVERTER_STORAGE",
    location: "Abuja, FCT",
    systemSize: "50kVA / 100kWh LiFePO4 Bank",
    summary:
      "High-autonomy commercial battery room featuring five parallel hybrid inverters and ten 10kWh 48V Lithium Iron Phosphate floor units with industrial cable trunking.",
    challenge:
      "Facility required silent 24/7 uninterruptible power across office floors and heavy HVAC loads without generator noise.",
    solution:
      "Installed ten 10kWh 48V LiFePO4 modules wired to five synchronized inverters inside a climate-controlled utility room with clean switchgear separation.",
    featured: true,
    published: true,
    completedAt: "2026-11-02",
    imageSlugs: [
      "commercial-5x-parallel-10-batteries",
      "10kwh-48v-lifepo4-crates",
      "lifepo4-batteries-new-stock",
    ],
  },
  {
    slug: "commercial-green-roof-solar-array",
    title: "Large-Scale Commercial Rooftop Solar PV Array",
    category: "SOLAR_COMMERCIAL",
    location: "South-East Nigeria",
    systemSize: "45kWp Commercial PV",
    summary:
      "Multi-row high-efficiency monocrystalline solar PV array mounted across a wide-span commercial pitched green metal roof by our certified installation crew.",
    challenge:
      "Maximizing solar yield across a long-span industrial roof while maintaining watertight fasteners and safe service walkways.",
    solution:
      "Engineered corrosion-resistant aluminum rail rows with EPDM-sealed clamps, string-level DC surge protection, and balanced roof load distribution.",
    featured: true,
    published: true,
    completedAt: "2026-09-20",
    imageSlugs: [
      "commercial-green-roof-array",
      "large-ground-mount-solar-farm",
      "panel-staging-warehouse",
    ],
  },
  {
    slug: "duplex-full-roof-solar-installation",
    title: "Executive Duplex Multi-Plane Solar & Lithium System",
    category: "SOLAR_RESIDENTIAL",
    location: "Enugu, Nigeria",
    systemSize: "10kVA Hybrid / 15kWh LiFePO4",
    summary:
      "Full-roof residential solar installation paired with indoor hybrid inverter and lithium storage powering ACs, borehole pump, freezers, and home electronics 24/7.",
    challenge:
      "Complex hipped roof geometry with multiple orientations required careful string design to prevent shading losses.",
    solution:
      "Split PV strings across independent MPPT trackers and mounted sleek black-frame panels flush to the stone-coated roof tiles.",
    featured: true,
    published: true,
    completedAt: "2026-11-18",
    imageSlugs: [
      "duplex-full-roof-solar-array",
      "multi-plane-residential-array",
      "residential-pitched-tile-install",
      "residential-hybrid-lithium-01",
    ],
  },
  {
    slug: "steel-carport-solar-canopy",
    title: "Custom Galvanized Steel Solar Carport & Ground Array",
    category: "SOLAR_COMMERCIAL",
    location: "Port Harcourt, Nigeria",
    systemSize: "18kWp Dual-Purpose Canopy",
    summary:
      "Structural steel fabrication and solar PV integration turning open parking bays into shaded carports that generate clean electricity all day.",
    challenge:
      "Limited usable roof area on the main building prevented installing enough solar panels for daytime load coverage.",
    solution:
      "Fabricated heavy-gauge steel canopy frames on site, anchored to reinforced concrete footings, and topped with high-output bifacial/mono PV panels.",
    featured: true,
    published: true,
    completedAt: "2026-08-28",
    imageSlugs: [
      "carport-canopy-solar-structure",
      "steel-frame-ground-array-01",
      "canopy-frame-fabrication-team",
    ],
  },
  {
    slug: "residential-hybrid-lithium-upgrades",
    title: "Residential Hybrid Inverter & LiFePO4 Commissioning",
    category: "INVERTER_STORAGE",
    location: "Lagos & Enugu",
    systemSize: "5kVA – 10kVA / 5kWh – 15kWh",
    summary:
      "Neat wall-mounted residential hybrid inverter installations (Cospower & LiFePO4 lithium packs, plus tubular backup options) with clean distribution boards and surge arrestors.",
    challenge:
      "Homeowners needed compact, zero-fume indoor power backup that fits neatly inside utility corridors and apartments.",
    solution:
      "Delivered clean trunked cabling, dedicated AC/DC changeover protection, and full load commissioning with homeowner handover training.",
    featured: false,
    published: true,
    completedAt: "2026-12-01",
    imageSlugs: [
      "cospower-wall-lithium-02",
      "residential-hybrid-lithium-01",
      "engineer-with-lithium-system",
      "residential-inverter-commissioning",
      "tubular-battery-inverter-site",
    ],
  },
  {
    slug: "new-build-electrical-conduit-engineering",
    title: "Commercial Building Electrical Conduit & Site Supervision",
    category: "ELECTRICAL_ENGINEERING",
    location: "Abuja & South-East Nigeria",
    systemSize: "Multi-Storey Commercial Conduit",
    summary:
      "End-to-end electrical engineering supervision from structural decking conduit piping to distribution board planning on multi-storey commercial developments.",
    challenge:
      "Coordinating high-load electrical conduits, solar-ready risers, and lighting circuits within tight structural concrete pour schedules.",
    solution:
      "Deployed experienced site engineers to lay out heavy-duty PVC/galvanized conduits directly off architectural and MEP drawings before slab casting.",
    featured: true,
    published: true,
    completedAt: "2026-10-05",
    imageSlugs: [
      "slab-conduit-piping-team",
      "site-supervision-commercial-01",
      "site-lead-inspection",
      "lead-engineer-ppe-portrait",
    ],
  },
  {
    slug: "hv-distribution-transformer-servicing",
    title: "High-Voltage Distribution Transformer & Pole Servicing",
    category: "TRANSFORMER_HV",
    location: "South-East Nigeria",
    systemSize: "33kV / 11kV Distribution",
    summary:
      "Utility-grade transformer installation, overhead pole termination, feeder pillar integration, and preventive maintenance for estates and commercial facilities.",
    challenge:
      "Recurring phase imbalance and feeder dropouts were damaging estate electrical infrastructure.",
    solution:
      "Performed full overhead inspection, transformer terminal servicing, earthing verification, and protective switchgear calibration.",
    featured: true,
    published: true,
    completedAt: "2026-09-10",
    imageSlugs: ["hv-transformer-pole-servicing", "lead-engineer-ppe-portrait"],
  },
  {
    slug: "architectural-pop-geometric-led-lighting",
    title: "Architectural POP Ceiling & Geometric Linear LED Lighting",
    category: "LIGHTING_POP",
    location: "Lagos & Abuja",
    systemSize: "Full-Residence Architectural LED",
    summary:
      "Precision recessed aluminum-channel linear LED profiles and nested geometric POP ceiling fixtures engineered for luxury residential interiors.",
    challenge:
      "Achieving seamless shadow-free geometric light lines with serviceable concealed drivers and low inverter power draw.",
    solution:
      "Integrated high-CRI 24V LED linear strips inside custom recessed diffusers with accessible remote power supplies and multi-zone dimming.",
    featured: true,
    published: true,
    completedAt: "2026-11-25",
    imageSlugs: [
      "modern-pop-led-geometric-ceiling",
      "geometric-led-ceiling-hallway",
    ],
  },
  {
    slug: "residential-rooftop-solar-portfolio",
    title: "Estate Rooftop Solar PV Installations",
    category: "SOLAR_RESIDENTIAL",
    location: "Nationwide, Nigeria",
    systemSize: "3.5kWp – 12kWp Residential",
    summary:
      "Proven residential solar deployments across corrugated, stone-coated, and aluminum roofs with wind-rated rail hardware and weatherproof DC routing.",
    challenge:
      "Diverse Nigerian roof profiles require tailored mounting brackets and neat cable entry points to prevent leaks.",
    solution:
      "Standardized aluminum L-foot and hanger-bolt mounting kits with UV-rated solar cables and clean roof-edge finishes.",
    featured: false,
    published: true,
    completedAt: "2026-10-28",
    imageSlugs: [
      "residential-roof-array-overview",
      "residential-corrugated-roof-01",
      "roof-rail-mounting-progress",
      "compact-roof-array-cropped",
      "solar-site-engineer-cropped",
    ],
  },
];

export const SEED_PACKAGES: SeedPackage[] = [
  {
    slug: "home-starter-3-5kva-lithium",
    name: "Home Starter 3.5kVA Lithium",
    tier: "RESIDENTIAL",
    inverterKva: 3.5,
    batteryKwh: 5,
    panelWatts: 2200,
    priceNgn: null,
    summary:
      "Ideal for 2–3 bedroom apartments: powers lighting, fans, TVs, laptops, router, and an inverter refrigerator reliably day and night.",
    highlights: [
      "3.5kVA Pure Sine Wave Hybrid Inverter",
      "5kWh 24V/48V LiFePO4 Lithium Battery",
      "4 × 550W Monocrystalline Solar Panels",
      "Complete AC/DC Surge Protection & Installation",
    ],
    imageSlug: "cospower-wall-lithium-02",
    inStock: true,
    featured: true,
    sortOrder: 1,
  },
  {
    slug: "home-pro-5kva-10kwh-lithium",
    name: "Home Pro 5kVA + 10kWh LiFePO4",
    tier: "RESIDENTIAL",
    inverterKva: 5,
    batteryKwh: 10,
    panelWatts: 4400,
    priceNgn: null,
    summary:
      "Our most popular family home package: runs 1–2 inverter ACs, freezer, pumping machine, lighting, and home office without generator noise.",
    highlights: [
      "5kVA 48V Hybrid MPPT Inverter",
      "10kWh 48V Floor-Standing LiFePO4 Battery",
      "8 × 550W High-Efficiency Solar Panels",
      "Full Roof Mounting Kit, Cabling & Commissioning",
    ],
    imageSlug: "residential-hybrid-lithium-01",
    inStock: true,
    featured: true,
    sortOrder: 2,
  },
  {
    slug: "executive-duplex-10kva-15kwh",
    name: "Executive Duplex 10kVA + 15kWh",
    tier: "RESIDENTIAL",
    inverterKva: 10,
    batteryKwh: 15,
    panelWatts: 6600,
    priceNgn: null,
    summary:
      "Built for 4–5 bedroom duplexes with multiple inverter ACs, deep freezers, borehole pump, security lighting, and entertainment systems.",
    highlights: [
      "10kVA Heavy-Duty Hybrid Inverter (Single/Parallel)",
      "15kWh 48V LiFePO4 Lithium Storage Bank",
      "12 × 550W Monocrystalline Solar Array",
      "Smart Changeover, Surge Arrestors & 2-Year Workmanship Support",
    ],
    imageSlug: "duplex-full-roof-solar-array",
    inStock: true,
    featured: true,
    sortOrder: 3,
  },
  {
    slug: "sme-office-20kva-parallel-bank",
    name: "SME & Office 20kVA–30kVA Parallel Bank",
    tier: "COMMERCIAL",
    inverterKva: 25,
    batteryKwh: 40,
    panelWatts: 16500,
    priceNgn: null,
    summary:
      "Scalable 3-phase parallel hybrid architecture for clinics, plazas, offices, and hotels looking to slash diesel spend by 70%+.",
    highlights: [
      "3× Parallel Hybrid Inverters (3-Phase Ready)",
      "4 × 10kWh 48V LiFePO4 Battery Modules (40kWh)",
      "30 × 550W Commercial Roof or Carport PV Array",
      "Dedicated Breaker Panel, Busbars & Site Engineering",
    ],
    imageSlug: "multi-inverter-bank-green-wall",
    inStock: true,
    featured: true,
    sortOrder: 4,
  },
  {
    slug: "industrial-50kva-commercial-power-room",
    name: "Industrial 50kVA–60kVA Power Room",
    tier: "INDUSTRIAL",
    inverterKva: 60,
    batteryKwh: 100,
    panelWatts: 40000,
    priceNgn: null,
    summary:
      "Turnkey commercial power room engineered with 5–6 parallel hybrid inverters and 80kWh–100kWh+ lithium storage for 24/7 uninterrupted facility power.",
    highlights: [
      "5–6× Parallel Commercial Hybrid Inverters",
      "8–10 × 10kWh 48V LiFePO4 Floor Battery Bank",
      "40kWp+ Commercial Roof / Ground-Mount Solar Farm",
      "Custom Switchgear, Thermal Design & Preventive SLA",
    ],
    imageSlug: "commercial-6x-parallel-power-room",
    inStock: true,
    featured: false,
    sortOrder: 5,
  },
  {
    slug: "wholesale-10kwh-48v-lifepo4-supply",
    name: "10kWh 48V LiFePO4 Battery Supply (Retail & Bulk)",
    tier: "HARDWARE_SUPPLY",
    inverterKva: 0,
    batteryKwh: 10,
    panelWatts: 0,
    priceNgn: null,
    summary:
      "Direct supply of factory-crated 10kWh 48V Lithium Iron Phosphate (LiFePO4) batteries with smart BMS for installers, estates, and commercial upgrades.",
    highlights: [
      "10kWh 48V Grade-A LiFePO4 Cells (6,000+ Cycles)",
      "Built-In Smart BMS with LCD & Parallel Comm Ports",
      "Single Unit or Pallet/Crate Bulk Dispatch Nationwide",
      "Optional Certified Integration by Anyipowatech101 Engineers",
    ],
    imageSlug: "10kwh-48v-lifepo4-crates",
    inStock: true,
    featured: false,
    sortOrder: 6,
  },
];

export const SEED_TESTIMONIALS: SeedTestimonial[] = [
  {
    id: "test-1",
    clientName: "Chief O. Nwosu",
    roleOrLocation: "Duplex Homeowner, Enugu",
    quote:
      "Since Anyipowatech101 commissioned our 10kVA solar and lithium setup, our generator barely runs. Their roof work and indoor cable finish are top-notch.",
    rating: 5,
    projectSlug: "duplex-full-roof-solar-installation",
    sortOrder: 1,
  },
  {
    id: "test-2",
    clientName: "Dr. A. Balogun",
    roleOrLocation: "Facility Director, Lagos",
    quote:
      "The parallel inverter power room they engineered cut our monthly diesel expenses dramatically. Professional site survey, clean busbar layout, and zero downtime.",
    rating: 5,
    projectSlug: "commercial-6x-parallel-power-room",
    sortOrder: 2,
  },
  {
    id: "test-3",
    clientName: "Engr. C. Okeke",
    roleOrLocation: "Property Developer, Abuja",
    quote:
      "We engaged Anyipowatech101 from slab conduit piping through POP geometric LED lighting and final solar commissioning. One reliable engineering team end-to-end.",
    rating: 5,
    projectSlug: "architectural-pop-geometric-led-lighting",
    sortOrder: 3,
  },
];

export function resolveSeedProjectImages(slugs: string[]) {
  return slugs.map((slug, idx) => {
    const asset = getMediaBySlug(slug);
    return {
      url: asset.url,
      alt: asset.alt,
      width: asset.width,
      height: asset.height,
      blurDataUrl: asset.blurDataURL,
      sortOrder: idx,
      isCover: idx === 0,
    };
  });
}
