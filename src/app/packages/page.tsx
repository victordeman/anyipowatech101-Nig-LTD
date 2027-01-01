import type { Metadata } from "next";
import { Suspense } from "react";
import { getPackages } from "@/lib/catalog";
import { PackagesCatalog } from "@/components/packages/PackagesCatalog";
import { SectionHeading } from "@/components/ui/SectionHeading";

export const metadata: Metadata = {
  title: "Solar & Inverter Packages",
  description:
    "Engineered hybrid inverter and LiFePO4 lithium solar packages — from 3.5kVA home systems to 60kVA parallel commercial power rooms and wholesale 10kWh 48V battery supply.",
};

export const revalidate = 60;

export default async function PackagesPage() {
  const packages = await getPackages();

  return (
    <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
      <SectionHeading
        eyebrow="Turnkey Systems"
        title="Solar, Hybrid Inverter & LiFePO4 Packages"
        description="Every package includes certified mounting hardware, surge protection, professional installation, and commissioning by Anyipowatech101 engineers. Final pricing is confirmed after your free load sizing and site survey."
      />

      <div className="mt-10">
        <Suspense fallback={<p className="text-sm text-slate-500">Loading packages…</p>}>
          <PackagesCatalog packages={packages} />
        </Suspense>
      </div>
    </div>
  );
}
