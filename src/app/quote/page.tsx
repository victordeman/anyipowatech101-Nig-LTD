import type { Metadata } from "next";
import { Suspense } from "react";
import { QuoteForm } from "@/components/quotes/QuoteForm";
import { SectionHeading } from "@/components/ui/SectionHeading";

export const metadata: Metadata = {
  title: "Request a Quote",
  description:
    "Request a free solar, inverter, LiFePO4 battery, or electrical engineering site survey and formal quote from Anyipowatech101 Nig LTD anywhere in Nigeria.",
};

export default function QuotePage() {
  return (
    <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
      <SectionHeading
        eyebrow="Free Site Survey"
        title="Request Your Quote"
        description="Tell us about your property and power needs. You'll receive a reference code instantly, then our engineering team confirms your survey."
        align="center"
      />
      <div className="mt-10">
        <Suspense fallback={<p className="text-center text-sm text-slate-500">Loading form…</p>}>
          <QuoteForm />
        </Suspense>
      </div>
    </div>
  );
}
