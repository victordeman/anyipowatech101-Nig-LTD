import Image from "next/image";
import Link from "next/link";
import {
  ArrowRight,
  BatteryCharging,
  Building2,
  Calculator,
  CheckCircle2,
  Lightbulb,
  ShieldCheck,
  Sun,
  Wrench,
  Zap,
} from "lucide-react";
import { getPackages, getPublishedProjects, getPublishedTestimonials } from "@/lib/catalog";
import {
  buildWhatsAppUrl,
  COMPANY,
  formatNgn,
  PACKAGE_TIER_LABELS,
  PROJECT_CATEGORY_LABELS,
} from "@/lib/company";
import { getMediaBySlug, HERO_MEDIA } from "@/lib/media";
import { Badge } from "@/components/ui/Badge";
import { buttonStyles } from "@/components/ui/Button";
import { SectionHeading } from "@/components/ui/SectionHeading";

export const revalidate = 60;

const SERVICE_PILLARS = [
  {
    id: "solar-pv",
    title: "Residential & Commercial Solar PV",
    description:
      "Pitched tile, corrugated metal, commercial green-roof arrays, and custom galvanized steel carport canopies built for Nigerian weather.",
    imageSlug: "commercial-green-roof-array",
    icon: Sun,
  },
  {
    id: "inverter-storage",
    title: "Parallel Inverter & LiFePO4 Power Rooms",
    description:
      "From compact 3.5kVA home setups to 50kVA–60kVA+ multi-inverter commercial rooms with 10kWh 48V LiFePO4 battery banks.",
    imageSlug: "commercial-5x-parallel-10-batteries",
    icon: BatteryCharging,
  },
  {
    id: "electrical-conduit",
    title: "Electrical & New-Build Conduit Engineering",
    description:
      "Slab conduit piping, commercial distribution boards, earthing, and full-building MEP supervision from foundation to handover.",
    imageSlug: "slab-conduit-piping-team",
    icon: Building2,
  },
  {
    id: "transformer-hv",
    title: "High-Voltage & Transformer Servicing",
    description:
      "33kV/11kV distribution transformer installation, overhead pole termination, feeder pillars, and preventive estate maintenance.",
    imageSlug: "hv-transformer-pole-servicing",
    icon: Zap,
  },
  {
    id: "lighting-pop",
    title: "Architectural POP & Geometric LED Lighting",
    description:
      "Recessed linear LED channels and nested geometric POP ceiling illumination engineered for low inverter draw and luxury aesthetics.",
    imageSlug: "modern-pop-led-geometric-ceiling",
    icon: Lightbulb,
  },
];

const PROCESS_STEPS = [
  {
    step: "01",
    title: "Load Audit & Sizing",
    detail: "Use our load calculator or share your appliance list so we right-size your kVA, kWh, and solar yield.",
  },
  {
    step: "02",
    title: "On-Site Engineering Survey",
    detail: "Our engineers inspect your roof, distribution board, and power room layout to prepare a transparent BOQ.",
  },
  {
    step: "03",
    title: "Certified Installation",
    detail: "Clean rail mounting, surge protection, trunked DC/AC cabling, and parallel battery commissioning by our PPE-equipped team.",
  },
  {
    step: "04",
    title: "Handover & Support",
    detail: "Full load testing, system training, and ongoing preventive maintenance across Nigeria.",
  },
];

export default async function HomePage() {
  const [featuredProjects, featuredPackages, testimonials] = await Promise.all([
    getPublishedProjects({ featuredOnly: true, limit: 6 }),
    getPackages({ featuredOnly: true }),
    getPublishedTestimonials(),
  ]);

  const groundSolar = getMediaBySlug("large-ground-mount-solar-farm");
  const canopyTeam = getMediaBySlug("canopy-frame-fabrication-team");

  const localBusinessJsonLd = {
    "@context": "https://schema.org",
    "@type": "ElectricalContractor",
    name: COMPANY.name,
    description: COMPANY.tagline,
    telephone: COMPANY.phone,
    email: COMPANY.email,
    address: {
      "@type": "PostalAddress",
      streetAddress: "No 45 Bedewright Street, Uwani",
      addressLocality: "Enugu",
      addressCountry: "NG",
    },
    areaServed: "Nigeria",
    url: process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000",
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(localBusinessJsonLd) }}
      />

      {/* Hero Section */}
      <section className="relative overflow-hidden bg-slate-950 text-white">
        <div className="absolute inset-0">
          <Image
            src={HERO_MEDIA.url}
            alt={HERO_MEDIA.alt}
            fill
            priority
            sizes="100vw"
            placeholder="blur"
            blurDataURL={HERO_MEDIA.blurDataURL}
            className="object-cover opacity-30"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-slate-950 via-slate-950/88 to-slate-950/55" />
        </div>

        <div className="relative mx-auto grid max-w-7xl gap-10 px-4 py-16 sm:px-6 sm:py-24 lg:grid-cols-12 lg:items-center lg:px-8">
          <div className="lg:col-span-7">
            <span className="inline-flex items-center gap-2 rounded-full border border-amber-400/30 bg-amber-500/15 px-3.5 py-1 text-xs font-semibold uppercase tracking-wider text-amber-300">
              <Zap className="h-3.5 w-3.5" aria-hidden="true" />
              Anyipowatech101 Nig LTD &bull; Nationwide Nigeria
            </span>
            <h1 className="mt-5 text-3xl font-extrabold tracking-tight text-white sm:text-5xl lg:text-[3.25rem] lg:leading-[1.1]">
              Reliable Solar, Parallel LiFePO4 Storage &amp; Electrical Engineering
            </h1>
            <p className="mt-5 max-w-2xl text-base leading-relaxed text-slate-300 sm:text-lg">
              We engineer, supply, and commission residential and commercial solar PV arrays,
              multi-inverter lithium power rooms, HV transformers, new-build electrical conduits,
              and modern architectural LED lighting.
            </p>

            <div className="mt-8 flex flex-wrap gap-3">
              <Link href="/calculator" className={buttonStyles("primary", "lg")}>
                <Calculator className="h-5 w-5" aria-hidden="true" />
                Size Your System
              </Link>
              <Link href="/quote" className={buttonStyles("dark", "lg")}>
                Request Site Survey
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </div>

            <div className="mt-10 grid grid-cols-2 gap-4 border-t border-white/10 pt-6 sm:grid-cols-4">
              <div>
                <p className="font-mono text-xl font-bold text-amber-400">3.5–100kVA</p>
                <p className="text-xs text-slate-400">Home to Commercial</p>
              </div>
              <div>
                <p className="font-mono text-xl font-bold text-amber-400">LiFePO4</p>
                <p className="text-xs text-slate-400">10kWh 48V Storage</p>
              </div>
              <div>
                <p className="font-mono text-xl font-bold text-amber-400">33kV/11kV</p>
                <p className="text-xs text-slate-400">HV &amp; Transformers</p>
              </div>
              <div>
                <p className="font-mono text-xl font-bold text-amber-400">100%</p>
                <p className="text-xs text-slate-400">Real Field Portfolio</p>
              </div>
            </div>
          </div>

          <div className="lg:col-span-5">
            <div className="overflow-hidden rounded-2xl border border-white/15 bg-slate-900/80 shadow-2xl">
              <div className="relative aspect-[4/3]">
                <Image
                  src={groundSolar.url}
                  alt={groundSolar.alt}
                  fill
                  sizes="(max-width: 1024px) 100vw, 40vw"
                  placeholder="blur"
                  blurDataURL={groundSolar.blurDataURL}
                  className="object-cover"
                />
              </div>
              <div className="flex items-center justify-between gap-4 px-5 py-4">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wider text-amber-400">
                    Turnkey Engineering
                  </p>
                  <p className="text-sm font-medium text-white">
                    Rooftop, Ground-Mount &amp; Carport Solar
                  </p>
                </div>
                <Link
                  href="/projects"
                  className="shrink-0 text-xs font-semibold text-amber-300 hover:text-amber-200"
                >
                  View Portfolio &rarr;
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Services Overview */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 sm:py-20 lg:px-8">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <SectionHeading
            eyebrow="Our Core Capabilities"
            title="Full-Spectrum Power & Electrical Engineering"
            description="Every photo on this platform comes directly from our completed Nigerian residential, commercial, and utility job sites."
          />
          <Link href="/services" className={buttonStyles("outline", "md", "shrink-0")}>
            Explore All Services
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="mt-10 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {SERVICE_PILLARS.map((service) => {
            const media = getMediaBySlug(service.imageSlug);
            const Icon = service.icon;
            return (
              <Link
                key={service.id}
                href={`/services#${service.id}`}
                className="group flex flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition-all hover:-translate-y-0.5 hover:border-amber-300 hover:shadow-md"
              >
                <div className="relative aspect-[16/10] bg-slate-100">
                  <Image
                    src={media.url}
                    alt={media.alt}
                    fill
                    sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                    placeholder="blur"
                    blurDataURL={media.blurDataURL}
                    className="object-cover transition-transform duration-300 group-hover:scale-105"
                  />
                </div>
                <div className="flex flex-1 flex-col p-5">
                  <div className="mb-3 flex h-10 w-10 items-center justify-center rounded-xl bg-amber-100 text-amber-800">
                    <Icon className="h-5 w-5" aria-hidden="true" />
                  </div>
                  <h3 className="text-lg font-bold text-slate-900 group-hover:text-amber-700">
                    {service.title}
                  </h3>
                  <p className="mt-2 flex-1 text-sm leading-relaxed text-slate-600">
                    {service.description}
                  </p>
                  <span className="mt-4 inline-flex items-center gap-1 text-sm font-semibold text-amber-700">
                    Scope &amp; Specs <ArrowRight className="h-4 w-4" />
                  </span>
                </div>
              </Link>
            );
          })}
        </div>
      </section>

      {/* Featured Projects */}
      <section className="border-y border-slate-200 bg-slate-100/70 py-16 sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <SectionHeading
              eyebrow="Proven Track Record"
              title="Featured Installations & Field Projects"
              description="Real parallel power rooms, rooftop arrays, steel canopies, transformer maintenance, and architectural lighting."
            />
            <Link href="/projects" className={buttonStyles("secondary", "md", "shrink-0")}>
              All Projects
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          <div className="mt-10 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {featuredProjects.map((project) => {
              const cover = project.images[0];
              return (
                <Link
                  key={project.slug}
                  href={`/projects/${project.slug}`}
                  className="group flex flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition-all hover:-translate-y-0.5 hover:shadow-md"
                >
                  <div className="relative aspect-[4/3] bg-slate-100">
                    {cover && (
                      <Image
                        src={cover.url}
                        alt={cover.alt}
                        fill
                        sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                        placeholder={cover.blurDataUrl ? "blur" : "empty"}
                        blurDataURL={cover.blurDataUrl ?? undefined}
                        className="object-cover transition-transform duration-300 group-hover:scale-105"
                      />
                    )}
                    <div className="absolute left-3 top-3">
                      <Badge tone="amber">{PROJECT_CATEGORY_LABELS[project.category]}</Badge>
                    </div>
                  </div>
                  <div className="flex flex-1 flex-col p-5">
                    <p className="font-mono text-xs font-semibold text-amber-700">
                      {project.systemSize} &bull; {project.location}
                    </p>
                    <h3 className="mt-1.5 text-lg font-bold text-slate-900 group-hover:text-amber-700">
                      {project.title}
                    </h3>
                    <p className="mt-2 line-clamp-2 flex-1 text-sm text-slate-600">
                      {project.summary}
                    </p>
                  </div>
                </Link>
              );
            })}
          </div>
        </div>
      </section>

      {/* Featured Packages */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 sm:py-20 lg:px-8">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <SectionHeading
            eyebrow="Turnkey Systems & Supply"
            title="Popular Solar & Inverter Packages"
            description="Engineered with Grade-A LiFePO4 batteries, monocrystalline panels, and certified protection gear."
          />
          <Link href="/packages" className={buttonStyles("outline", "md", "shrink-0")}>
            View Full Catalog
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="mt-10 grid gap-6 md:grid-cols-2 lg:grid-cols-4">
          {featuredPackages.slice(0, 4).map((pkg) => (
            <div
              key={pkg.slug}
              className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <Badge tone="slate">{PACKAGE_TIER_LABELS[pkg.tier]}</Badge>
                  {pkg.inStock && <Badge tone="emerald">In Stock</Badge>}
                </div>
                <h3 className="mt-3 text-lg font-bold text-slate-900">{pkg.name}</h3>
                <p className="mt-1 font-mono text-sm font-bold text-amber-700">
                  {formatNgn(pkg.priceNgn)}
                </p>
                <div className="mt-3 flex flex-wrap gap-2 font-mono text-xs text-slate-600">
                  {pkg.inverterKva > 0 && (
                    <span className="rounded bg-slate-100 px-2 py-1">{pkg.inverterKva}kVA</span>
                  )}
                  {pkg.batteryKwh > 0 && (
                    <span className="rounded bg-slate-100 px-2 py-1">{pkg.batteryKwh}kWh</span>
                  )}
                  {pkg.panelWatts > 0 && (
                    <span className="rounded bg-slate-100 px-2 py-1">
                      {(pkg.panelWatts / 1000).toFixed(1)}kWp
                    </span>
                  )}
                </div>
                <ul className="mt-4 space-y-2 text-xs text-slate-600">
                  {pkg.highlights.slice(0, 3).map((item) => (
                    <li key={item} className="flex items-start gap-2">
                      <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-600" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
              <Link
                href={`/quote?package=${pkg.slug}`}
                className={buttonStyles("secondary", "sm", "mt-5 w-full")}
              >
                Request This Package
              </Link>
            </div>
          ))}
        </div>
      </section>

      {/* Process Section */}
      <section className="bg-slate-950 py-16 text-white sm:py-20">
        <div className="mx-auto grid max-w-7xl gap-10 px-4 sm:px-6 lg:grid-cols-12 lg:items-center lg:px-8">
          <div className="lg:col-span-7">
            <p className="text-xs font-bold uppercase tracking-widest text-amber-400">
              How We Deliver
            </p>
            <h2 className="mt-2 text-2xl font-bold tracking-tight sm:text-4xl">
              Engineered Right From Load Audit to Commissioning
            </h2>
            <div className="mt-8 grid gap-5 sm:grid-cols-2">
              {PROCESS_STEPS.map((item) => (
                <div
                  key={item.step}
                  className="rounded-xl border border-white/10 bg-white/5 p-5"
                >
                  <span className="font-mono text-xs font-bold text-amber-400">
                    STEP {item.step}
                  </span>
                  <h3 className="mt-1 text-base font-bold text-white">{item.title}</h3>
                  <p className="mt-2 text-sm text-slate-300">{item.detail}</p>
                </div>
              ))}
            </div>
          </div>

          <div className="lg:col-span-5">
            <div className="overflow-hidden rounded-2xl border border-white/10">
              <div className="relative aspect-[4/3]">
                <Image
                  src={canopyTeam.url}
                  alt={canopyTeam.alt}
                  fill
                  sizes="(max-width: 1024px) 100vw, 40vw"
                  placeholder="blur"
                  blurDataURL={canopyTeam.blurDataURL}
                  className="object-cover"
                />
              </div>
              <div className="bg-slate-900 p-5">
                <div className="flex items-center gap-2 text-sm font-semibold text-amber-400">
                  <ShieldCheck className="h-4 w-4" />
                  Safety-First Field Execution
                </div>
                <p className="mt-1 text-xs text-slate-300">
                  In-house electrical engineers, structural fabricators, and solar installers — no
                  unvetted shortcuts.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Testimonials */}
      {testimonials.length > 0 && (
        <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 sm:py-20 lg:px-8">
          <SectionHeading
            eyebrow="Client Feedback"
            title="Trusted by Homeowners, Developers & Facility Managers"
            align="center"
          />
          <div className="mt-10 grid gap-6 md:grid-cols-3">
            {testimonials.map((t) => (
              <blockquote
                key={t.id}
                className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-6 shadow-sm"
              >
                <p className="text-sm leading-relaxed text-slate-700">&ldquo;{t.quote}&rdquo;</p>
                <footer className="mt-5 border-t border-slate-100 pt-4">
                  <p className="text-sm font-bold text-slate-900">{t.clientName}</p>
                  <p className="text-xs text-slate-500">{t.roleOrLocation}</p>
                </footer>
              </blockquote>
            ))}
          </div>
        </section>
      )}

      {/* Final CTA Banner */}
      <section className="mx-auto max-w-7xl px-4 pb-16 sm:px-6 lg:px-8">
        <div className="rounded-3xl bg-amber-500 px-6 py-12 text-slate-950 shadow-lg sm:px-12">
          <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-center">
            <div className="max-w-2xl">
              <h2 className="text-2xl font-extrabold tracking-tight sm:text-3xl">
                Ready to Eliminate Generator Noise &amp; Power Outages?
              </h2>
              <p className="mt-2 text-sm font-medium text-slate-900/80 sm:text-base">
                Calculate your exact inverter and battery size in 60 seconds, or book an on-site
                engineering survey anywhere in Nigeria.
              </p>
            </div>
            <div className="flex flex-wrap gap-3">
              <Link href="/calculator" className={buttonStyles("secondary", "lg")}>
                <Wrench className="h-4 w-4" />
                Launch Load Calculator
              </Link>
              <a
                href={buildWhatsAppUrl(
                  `Hello ${COMPANY.name}, I would like to book a solar/electrical site survey.`
                )}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center rounded-xl bg-white px-6 py-3 text-base font-semibold text-slate-950 shadow-sm hover:bg-slate-100"
              >
                Chat on WhatsApp
              </a>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
