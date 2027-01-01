import Link from "next/link";
import { Mail, MapPin, Phone, Zap } from "lucide-react";
import { COMPANY } from "@/lib/company";

export function Footer() {
  return (
    <footer className="border-t border-slate-800 bg-slate-950 text-slate-300">
      <div className="mx-auto grid max-w-7xl gap-10 px-4 py-14 sm:px-6 md:grid-cols-2 lg:grid-cols-4 lg:px-8">
        <div>
          <Link href="/" className="flex items-center gap-2.5 text-white">
            <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-amber-500 text-slate-950">
              <Zap className="h-5 w-5" aria-hidden="true" />
            </span>
            <span className="text-base font-extrabold tracking-tight">{COMPANY.name}</span>
          </Link>
          <p className="mt-4 text-sm leading-relaxed text-slate-400">
            Nigerian solar PV, parallel LiFePO4 energy storage, electrical conduit engineering,
            transformer servicing, and architectural LED lighting specialists.
          </p>
        </div>

        <div>
          <h3 className="text-xs font-bold uppercase tracking-widest text-amber-400">Services</h3>
          <ul className="mt-4 space-y-2.5 text-sm">
            <li>
              <Link href="/services#solar-pv" className="hover:text-white transition-colors">
                Residential &amp; Commercial Solar PV
              </Link>
            </li>
            <li>
              <Link href="/services#inverter-storage" className="hover:text-white transition-colors">
                Parallel Inverter &amp; LiFePO4 Rooms
              </Link>
            </li>
            <li>
              <Link href="/services#electrical-conduit" className="hover:text-white transition-colors">
                Electrical &amp; Conduit Engineering
              </Link>
            </li>
            <li>
              <Link href="/services#transformer-hv" className="hover:text-white transition-colors">
                Transformer &amp; HV Servicing
              </Link>
            </li>
            <li>
              <Link href="/services#lighting-pop" className="hover:text-white transition-colors">
                Architectural POP &amp; LED Lighting
              </Link>
            </li>
          </ul>
        </div>

        <div>
          <h3 className="text-xs font-bold uppercase tracking-widest text-amber-400">Platform</h3>
          <ul className="mt-4 space-y-2.5 text-sm">
            <li>
              <Link href="/projects" className="hover:text-white transition-colors">
                Completed Projects
              </Link>
            </li>
            <li>
              <Link href="/packages" className="hover:text-white transition-colors">
                Solar &amp; Battery Packages
              </Link>
            </li>
            <li>
              <Link href="/calculator" className="hover:text-white transition-colors">
                Load &amp; Solar Calculator
              </Link>
            </li>
            <li>
              <Link href="/quote" className="hover:text-white transition-colors">
                Request Site Survey / Quote
              </Link>
            </li>
            <li>
              <Link href="/track" className="hover:text-white transition-colors">
                Track Your Quote
              </Link>
            </li>
          </ul>
        </div>

        <div>
          <h3 className="text-xs font-bold uppercase tracking-widest text-amber-400">Contact</h3>
          <ul className="mt-4 space-y-3 text-sm text-slate-400">
            <li className="flex items-start gap-2.5">
              <Phone className="mt-0.5 h-4 w-4 shrink-0 text-amber-400" />
              <span>
                {COMPANY.phone}
                <br />
                {COMPANY.phoneSecondary}
              </span>
            </li>
            <li className="flex items-start gap-2.5">
              <Mail className="mt-0.5 h-4 w-4 shrink-0 text-amber-400" />
              <span>{COMPANY.email}</span>
            </li>
            <li className="flex items-start gap-2.5">
              <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-amber-400" />
              <span>
                {COMPANY.address}
                <br />
                <span className="text-slate-500">{COMPANY.coverage}</span>
              </span>
            </li>
          </ul>
        </div>
      </div>

      <div className="border-t border-slate-800/80">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-3 px-4 py-5 text-xs text-slate-500 sm:flex-row sm:px-6 lg:px-8">
          <p>
            &copy; {new Date().getFullYear()} {COMPANY.name}. All rights reserved.
          </p>
          <div className="flex items-center gap-4">
            <Link href="/about" className="hover:text-slate-300">
              About Us
            </Link>
            <Link href="/admin" className="hover:text-slate-300">
              Staff Portal
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
