import type { Metadata } from "next";
import { listAdminPackages } from "@/lib/admin-store";
import { AdminShell } from "@/components/admin/AdminShell";
import { PackagesManager } from "@/components/admin/PackagesManager";

export const metadata: Metadata = {
  title: "Manage Packages",
  robots: { index: false },
};

export const dynamic = "force-dynamic";

export default async function AdminPackagesPage() {
  const packages = await listAdminPackages();
  return (
    <AdminShell active="/admin/packages" title="Solar & Inverter Packages">
      <PackagesManager packages={packages} />
    </AdminShell>
  );
}
