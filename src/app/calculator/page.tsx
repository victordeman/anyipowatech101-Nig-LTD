import type { Metadata } from "next";
import { LoadCalculator } from "@/components/calculator/LoadCalculator";
import { SectionHeading } from "@/components/ui/SectionHeading";

export const metadata: Metadata = {
  title: "Load & Solar Sizing Calculator",
  description:
    "Size your hybrid inverter, LiFePO4 battery bank, and solar array in 60 seconds with Anyipowatech101's Nigerian appliance load calculator.",
};

export default function CalculatorPage() {
  return (
    <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
      <SectionHeading
        eyebrow="Free Sizing Tool"
        title="Load & Solar System Calculator"
        description="Select the appliances you want to power, set your backup and grid hours, and instantly see the inverter kVA, battery kWh, and solar kWp your property needs."
      />
      <div className="mt-10">
        <LoadCalculator />
      </div>
    </div>
  );
}
