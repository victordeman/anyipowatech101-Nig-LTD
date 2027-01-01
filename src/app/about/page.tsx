import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { Mail, MapPin, Phone, ShieldCheck } from "lucide-react";
import { buildWhatsAppUrl, COMPANY } from "@/lib/company";
import { getMediaBySlug } from "@/lib/media";
import { buttonStyles } from "@/components/ui/Button";
import { SectionHeading } from "@/components/ui/SectionHeading";

export const metadata: Metadata = {
  title: "About Us",
  description:
    "Meet Anyipowatech101 Nig LTD — a Nigerian solar PV, LiFePO4 storage, and electrical engineering company delivering turnkey power solutions nationwide.",
};

const STANDARDS = [
  {
    title: "Certified Field Safety",
    detail:
      "Full PPE on every site: hard hats, high-visibility vests, insulated tools, and lock-out/tag-out procedures for HV work.",
  },
  {
    title: "Grade-A Genuine Equipment",
    detail:
      "Factory-crated 10kWh 48V LiFePO4 batteries, pure sine wave hybrid inverters, and monocrystalline panels with verifiable warranty.",
  },
  {
    title: "Engineered Documentation",
    detail:
      "Every system ships with a load audit, single-line wiring diagram, surge protection plan, and commissioning checklist.",
  },
  {
    title: "After-Sales Support",
    detail:
      "Preventive maintenance visits, battery health reporting, and responsive WhatsApp support across Nigeria.",
  },
];

export default function AboutPage() {
  const leadPortrait = getMediaBySlug("lead-engineer-ppe-portrait");
  const commissioning = getMediaBySlug("engineer-with-lithium-system");
  const fieldLead = getMediaBySlug("site-lead-inspection");

  return (
    <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
      <div className="grid gap-10 lg:grid-cols-12 lg:items-center">
        <div className="lg:col-span-7">
          <SectionHeading
            eyebrow="About the Company"
            title="Powering Nigeria, One Engineered System at a Time"
            description={`${COMPANY.name} is a Nigerian solar PV, energy storage, and electrical engineering company. From single-room inverters to 60kVA parallel commercial power rooms, 33kV transformer servicing, new-build conduit piping, and architectural LED interiors — our in-house team designs, supplies, and commissions systems built to run for decades.`}
          />
          <div className="mt-6 flex flex-wrap gap-3">
            <Link href="/quote" className={buttonStyles("primary", "md")}>
              Book a Site Survey
            </Link>
            <a
              href={buildWhatsAppUrl(
                `Hello ${COMPANY.name}, I would like to speak with your engineering team.`
              )}
              target="_blank"
              rel="noopener noreferrer"
              className={buttonStyles("outline", "md")}
            >
              Chat on WhatsApp
            </a>
          </div>
        </div>

        <div className="lg:col-span-5">
          <div className="relative aspect-[4/5] overflow-hidden rounded-3xl border border-slate-200 bg-slate-100 shadow-md">
            <Image
              src={leadPortrait.url}
              alt={leadPortrait.alt}
              fill
              sizes="(max-width: 1024px) 100vw, 40vw"
              placeholder="blur"
              blurDataURL={leadPortrait.blurDataURL}
              className="object-cover"
            />
          </div>
          <div className="mt-3 rounded-xl border border-slate-200 bg-white px-4 py-3 shadow-sm">
            <p className="text-sm font-bold text-slate-950">{COMPANY.leadTitle}</p>
            <p className="text-xs text-slate-500">
              Solar PV • LiFePO4 Storage • Electrical &amp; HV Engineering
            </p>
          </div>
        </div>
      </div>

      <div className="mt-16 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
        {STANDARDS.map((s) => (
          <div
            key={s.title}
            className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"
          >
            <ShieldCheck className="h-6 w-6 text-amber-600" aria-hidden="true" />
            <h3 className="mt-3 text-sm font-bold text-slate-900">{s.title}</h3>
            <p className="mt-1.5 text-sm leading-relaxed text-slate-600">{s.detail}</p>
          </div>
        ))}
      </div>

      <div className="mt-16 grid gap-6 lg:grid-cols-2">
        <div className="relative aspect-[4/3] overflow-hidden rounded-3xl bg-slate-100">
          <Image
            src={commissioning.url}
            alt={commissioning.alt}
            fill
            sizes="(max-width: 1024px) 100vw, 50vw"
            placeholder="blur"
            blurDataURL={commissioning.blurDataURL}
            className="object-cover"
          />
        </div>
        <div className="relative aspect-[4/3] overflow-hidden rounded-3xl bg-slate-100">
          <Image
            src={fieldLead.url}
            alt={fieldLead.alt}
            fill
            sizes="(max-width: 1024px) 100vw, 50vw"
            placeholder="blur"
            blurDataURL={fieldLead.blurDataURL}
            className="object-cover"
          />
        </div>
      </div>

      <div className="mt-16 rounded-3xl bg-slate-950 px-6 py-10 text-white sm:px-10">
        <h2 className="text-xl font-bold sm:text-2xl">Work With Us Anywhere in Nigeria</h2>
        <div className="mt-6 grid gap-5 text-sm text-slate-300 sm:grid-cols-3">
          <p className="flex items-start gap-2.5">
            <Phone className="mt-0.5 h-4 w-4 shrink-0 text-amber-400" />
            <span>
              {COMPANY.phone}
              <br />
              {COMPANY.phoneSecondary}
            </span>
          </p>
          <p className="flex items-start gap-2.5">
            <Mail className="mt-0.5 h-4 w-4 shrink-0 text-amber-400" />
            {COMPANY.email}
          </p>
          <p className="flex items-start gap-2.5">
            <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-amber-400" />
            <span>
              {COMPANY.address}
              <br />
              <span className="text-slate-400">{COMPANY.coverage}</span>
            </span>
          </p>
        </div>
      </div>
    </div>
  );
}
