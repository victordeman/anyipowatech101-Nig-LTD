import type { Metadata } from "next";
import { TrackQuoteForm } from "@/components/quotes/TrackQuoteForm";
import { SectionHeading } from "@/components/ui/SectionHeading";

export const metadata: Metadata = {
  title: "Track Your Quote",
  description:
    "Track the status of your Anyipowatech101 quote or site survey using your reference code.",
  robots: { index: false },
};

export default function TrackPage() {
  return (
    <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
      <SectionHeading
        eyebrow="Customer Self-Service"
        title="Track Your Quote / Project Status"
        description="Enter the reference code you received when you submitted your request, plus your phone number or email to verify."
        align="center"
      />
      <div className="mt-10">
        <TrackQuoteForm />
      </div>
    </div>
  );
}
