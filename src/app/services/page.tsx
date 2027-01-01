import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, CheckCircle2 } from "lucide-react";
import { getMediaBySlug } from "@/lib/media";
import { buttonStyles } from "@/components/ui/Button";
import { SectionHeading } from "@/components/ui/SectionHeading";

export const metadata: Metadata = {
  title: "Services",
  description:
    "Solar PV installations, parallel LiFePO4 inverter power rooms, new-build electrical conduit engineering, HV transformer servicing, and architectural POP/LED lighting.",
};

const SERVICES = [
  {
    id: "solar-pv",
    eyebrow: "01 / Solar Generation",
    title: "Residential & Commercial Solar PV Installations",
    serviceParam: "Residential Solar & Inverter System",
    summary:
      "We engineer rooftop, ground-mounted, and custom galvanized steel carport solar arrays designed for maximum daily harvest and decades of structural integrity.",
    imageSlugs: ["commercial-green-roof-array", "carport-canopy-solar-structure"],
    scope: [
      "Stone-coated tile, corrugated metal, and long-span commercial roof mounting",
      "Custom steel carport canopies and ground-mount solar farms",
      "Multi-MPPT string design to eliminate shading losses on complex roofs",
      "DC surge protection devices (SPDs), UV-rated solar cabling, and clean earthing",
    ],
  },
  {
    id: "inverter-storage",
    eyebrow: "02 / Energy Storage",
    title: "Hybrid Inverters, Parallel Power Rooms & LiFePO4 Battery Supply",
    serviceParam: "Commercial Parallel Power Room (20kVA–100kVA+)",
    summary:
      "From tidy wall-mounted residential backup units to 5–6 parallel commercial inverter rooms with 100kWh+ floor-standing LiFePO4 storage banks, plus retail and bulk 10kWh 48V battery supply.",
    imageSlugs: ["commercial-6x-parallel-power-room", "10kwh-48v-lifepo4-crates"],
    scope: [
      "Single-phase residential (3.5kVA – 10kVA) and 3-phase parallel commercial (15kVA – 100kVA+)",
      "Grade-A 10kWh 48V LiFePO4 lithium battery banks (single unit or wholesale crates)",
      "Clean busbar architecture, dedicated AC/DC breakers, and automatic changeover",
      "Tubular battery backup installations and legacy system lithium upgrades",
    ],
  },
  {
    id: "electrical-conduit",
    eyebrow: "03 / MEP & Site Contracting",
    title: "Electrical Contracting & New-Build Conduit Engineering",
    serviceParam: "New-Build Electrical Conduit & Site Engineering",
    summary:
      "Full electrical engineering supervision from structural decking conduit piping through final distribution board termination for residential estates and multi-storey commercial buildings.",
    imageSlugs: ["slab-conduit-piping-team", "site-supervision-commercial-01"],
    scope: [
      "Pre-cast slab and beam electrical conduit piping off architectural/MEP drawings",
      "Solar-ready vertical risers and dedicated inverter sub-circuits",
      "Main distribution boards (MDBs), phase balancing, and earth-rod testing",
      "Full commercial and residential wiring, testing, and commissioning",
    ],
  },
  {
    id: "transformer-hv",
    eyebrow: "04 / Utility & High Voltage",
    title: "High-Voltage & Distribution Transformer Servicing",
    serviceParam: "High-Voltage / Distribution Transformer Servicing",
    summary:
      "Utility-grade 33kV/11kV transformer installation, overhead line termination, feeder pillar wiring, and preventive maintenance for estates, factories, and institutions.",
    imageSlugs: ["hv-transformer-pole-servicing", "lead-engineer-ppe-portrait"],
    scope: [
      "Overhead pole and plinth-mounted distribution transformer installation",
      "Feeder pillar termination, surge arrestor replacement, and phase balancing",
      "Insulation resistance testing, oil inspection, and earthing verification",
      "Emergency fault tracing and utility coordination support",
    ],
  },
  {
    id: "lighting-pop",
    eyebrow: "05 / Architectural Interiors",
    title: "Architectural POP & Geometric Linear LED Lighting",
    serviceParam: "Architectural POP & Geometric LED Lighting",
    summary:
      "Contemporary recessed geometric LED profiles and POP ceiling illumination designed to elevate luxury residences and offices while keeping inverter energy consumption ultra-low.",
    imageSlugs: ["modern-pop-led-geometric-ceiling", "geometric-led-ceiling-hallway"],
    scope: [
      "Recessed aluminum linear LED channels in custom geometric POP patterns",
      "Serviceable concealed 24V power supplies and multi-zone dimming",
      "Perimeter cove lighting, spotlight layouts, and smart switch integration",
      "Energy-efficient LED specification matched to solar/inverter circuits",
    ],
  },
];

export default function ServicesPage() {
  return (
    <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
      <SectionHeading
        eyebrow="Engineering Services"
        title="End-to-End Solar, Energy Storage & Electrical Solutions"
        description="Whether you are building from foundation, eliminating commercial diesel spend, or upgrading your residence to 24/7 lithium solar power, Anyipowatech101 handles design, supply, and commissioning."
      />

      <div className="mt-12 space-y-16">
        {SERVICES.map((service, idx) => {
          const primary = getMediaBySlug(service.imageSlugs[0]);
          const secondary = getMediaBySlug(service.imageSlugs[1]);
          return (
            <section
              key={service.id}
              id={service.id}
              className="scroll-mt-24 grid gap-8 rounded-3xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8 lg:grid-cols-12 lg:items-center"
            >
              <div className={idx % 2 === 1 ? "lg:col-span-6 lg:order-2" : "lg:col-span-6"}>
                <p className="font-mono text-xs font-bold uppercase tracking-widest text-amber-600">
                  {service.eyebrow}
                </p>
                <h2 className="mt-2 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
                  {service.title}
                </h2>
                <p className="mt-3 text-sm leading-relaxed text-slate-600 sm:text-base">
                  {service.summary}
                </p>
                <ul className="mt-5 space-y-2.5 text-sm text-slate-700">
                  {service.scope.map((item) => (
                    <li key={item} className="flex items-start gap-2.5">
                      <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
                <div className="mt-6 flex flex-wrap gap-3">
                  <Link
                    href={`/quote?service=${encodeURIComponent(service.serviceParam)}`}
                    className={buttonStyles("primary", "md")}
                  >
                    Request a Quote
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                  <Link href="/calculator" className={buttonStyles("outline", "md")}>
                    Estimate Load
                  </Link>
                </div>
              </div>

              <div
                className={
                  idx % 2 === 1
                    ? "grid grid-cols-2 gap-3 lg:col-span-6 lg:order-1"
                    : "grid grid-cols-2 gap-3 lg:col-span-6"
                }
              >
                <div className="relative aspect-[4/3] col-span-2 overflow-hidden rounded-2xl bg-slate-100">
                  <Image
                    src={primary.url}
                    alt={primary.alt}
                    fill
                    sizes="(max-width: 1024px) 100vw, 45vw"
                    placeholder="blur"
                    blurDataURL={primary.blurDataURL}
                    className="object-cover"
                  />
                </div>
                <div className="relative aspect-[16/9] col-span-2 overflow-hidden rounded-2xl bg-slate-100">
                  <Image
                    src={secondary.url}
                    alt={secondary.alt}
                    fill
                    sizes="(max-width: 1024px) 100vw, 45vw"
                    placeholder="blur"
                    blurDataURL={secondary.blurDataURL}
                    className="object-cover"
                  />
                </div>
              </div>
            </section>
          );
        })}
      </div>
    </div>
  );
}
