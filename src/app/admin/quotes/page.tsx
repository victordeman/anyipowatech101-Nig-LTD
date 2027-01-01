import type { Metadata } from "next";
import { listQuotes } from "@/lib/admin-store";
import { AdminShell } from "@/components/admin/AdminShell";
import { QuotesManager } from "@/components/admin/QuotesManager";

export const metadata: Metadata = {
  title: "Quotes & Surveys",
  robots: { index: false },
};

export const dynamic = "force-dynamic";

export default async function AdminQuotesPage() {
  const quotes = await listQuotes();

  return (
    <AdminShell active="/admin/quotes" title="Quotes & Site Surveys">
      <QuotesManager quotes={quotes} />
    </AdminShell>
  );
}
