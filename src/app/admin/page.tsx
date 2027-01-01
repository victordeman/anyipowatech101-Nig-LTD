import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { getQuoteCounts, listQuotes } from "@/lib/admin-store";
import { listAdminProjects, listAdminPackages } from "@/lib/admin-store";
import { QUOTE_STATUS_LABELS, buildCustomerWhatsAppUrl } from "@/lib/company";
import { Badge } from "@/components/ui/Badge";
import { AdminShell } from "@/components/admin/AdminShell";
import { isDatabaseConfigured } from "@/lib/db";

export const metadata: Metadata = {
  title: "Admin Overview",
  robots: { index: false },
};

export const dynamic = "force-dynamic";

const STATUS_TONES: Record<string, "amber" | "blue" | "emerald" | "slate" | "red"> = {
  NEW: "amber",
  SURVEY_SCHEDULED: "blue",
  QUOTED: "blue",
  APPROVED: "emerald",
  IN_PROGRESS: "emerald",
  COMPLETED: "emerald",
  ARCHIVED: "slate",
};

export default async function AdminOverviewPage() {
  const [counts, recentQuotes, projects, packages] = await Promise.all([
    getQuoteCounts(),
    listQuotes(),
    listAdminProjects(),
    listAdminPackages(),
  ]);

  const kpis = [
    { label: "New Quotes", value: counts.NEW ?? 0, tone: "amber" as const },
    { label: "Surveys Scheduled", value: counts.SURVEY_SCHEDULED ?? 0, tone: "blue" as const },
    { label: "Active Installations", value: counts.IN_PROGRESS ?? 0, tone: "emerald" as const },
    { label: "Published Projects", value: projects.filter((p) => p.published).length, tone: "slate" as const },
  ];

  return (
    <AdminShell active="/admin" title="Operations Overview">
      {!isDatabaseConfigured() && (
        <div className="mb-5 rounded-xl border border-amber-300 bg-amber-50 px-4 py-3 text-sm text-amber-900">
          <strong>Database not configured.</strong> Quotes will be stored in memory only (lost on
          restart). Set <code className="font-mono">DATABASE_URL</code> to enable full persistence
          and catalog editing.
        </div>
      )}

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {kpis.map((kpi) => (
          <div key={kpi.label} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <p className="text-xs font-semibold uppercase tracking-widest text-slate-500">
              {kpi.label}
            </p>
            <p className="mt-2 font-mono text-3xl font-bold text-slate-950">{kpi.value}</p>
          </div>
        ))}
      </div>

      <div className="mt-6 grid gap-4 sm:grid-cols-3">
        <Link
          href="/admin/quotes"
          className="flex items-center justify-between rounded-2xl border border-amber-200 bg-amber-50 px-5 py-4 text-sm font-semibold text-amber-900 hover:bg-amber-100"
        >
          Manage Quotes &amp; Surveys ({counts.TOTAL ?? 0})
          <ArrowRight className="h-4 w-4" />
        </Link>
        <Link
          href="/admin/projects"
          className="flex items-center justify-between rounded-2xl border border-slate-200 bg-white px-5 py-4 text-sm font-semibold text-slate-800 hover:bg-slate-50"
        >
          Projects ({projects.length})
          <ArrowRight className="h-4 w-4" />
        </Link>
        <Link
          href="/admin/packages"
          className="flex items-center justify-between rounded-2xl border border-slate-200 bg-white px-5 py-4 text-sm font-semibold text-slate-800 hover:bg-slate-50"
        >
          Packages ({packages.length})
          <ArrowRight className="h-4 w-4" />
        </Link>
      </div>

      <h2 className="mt-8 text-base font-bold text-slate-950">Latest Quote Requests</h2>
      <div className="mt-3 overflow-x-auto rounded-2xl border border-slate-200 bg-white shadow-sm">
        <table className="min-w-full divide-y divide-slate-200 text-sm">
          <thead className="bg-slate-50 text-left text-xs font-semibold uppercase tracking-wider text-slate-500">
            <tr>
              <th className="px-4 py-3">Reference</th>
              <th className="px-4 py-3">Customer</th>
              <th className="px-4 py-3">Service</th>
              <th className="px-4 py-3">Location</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {recentQuotes.slice(0, 8).map((q) => (
              <tr key={q.id} className="hover:bg-slate-50">
                <td className="px-4 py-3 font-mono text-xs font-semibold">{q.referenceCode}</td>
                <td className="px-4 py-3">
                  <p className="font-semibold text-slate-900">{q.customerName}</p>
                  <p className="text-xs text-slate-500">{q.phone}</p>
                </td>
                <td className="max-w-[220px] px-4 py-3 text-xs text-slate-600">{q.serviceType}</td>
                <td className="px-4 py-3 text-xs text-slate-600">
                  {q.city}, {q.state}
                </td>
                <td className="px-4 py-3">
                  <Badge tone={STATUS_TONES[q.status] ?? "slate"}>
                    {QUOTE_STATUS_LABELS[q.status]}
                  </Badge>
                </td>
                <td className="px-4 py-3">
                  <div className="flex gap-2">
                    <Link
                      href="/admin/quotes"
                      className="text-xs font-semibold text-amber-700 hover:underline"
                    >
                      Manage
                    </Link>
                    {(() => {
                      const waUrl = buildCustomerWhatsAppUrl(
                        q.phone,
                        `Hello ${q.customerName}, this is Anyipowatech101 regarding your quote ${q.referenceCode} (${q.serviceType}).`
                      );
                      return waUrl ? (
                        <a
                          href={waUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-xs font-semibold text-emerald-700 hover:underline"
                        >
                          WhatsApp
                        </a>
                      ) : null;
                    })()}
                  </div>
                </td>
              </tr>
            ))}
            {recentQuotes.length === 0 && (
              <tr>
                <td colSpan={6} className="px-4 py-8 text-center text-sm text-slate-500">
                  No quote requests yet. New submissions from /quote will appear here.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </AdminShell>
  );
}
