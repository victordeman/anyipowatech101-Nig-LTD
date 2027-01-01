"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { Loader2, MessageCircle, X } from "lucide-react";
import type { QuoteStatus } from "@prisma/client";
import type { AdminQuoteRow } from "@/lib/admin-store";
import { QUOTE_STATUS_LABELS, buildCustomerWhatsAppUrl, cn, formatNgn } from "@/lib/company";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";

const STATUS_TONES: Record<string, "amber" | "blue" | "emerald" | "slate"> = {
  NEW: "amber",
  SURVEY_SCHEDULED: "blue",
  QUOTED: "blue",
  APPROVED: "emerald",
  IN_PROGRESS: "emerald",
  COMPLETED: "emerald",
  ARCHIVED: "slate",
};

const ALL_STATUSES: QuoteStatus[] = [
  "NEW",
  "SURVEY_SCHEDULED",
  "QUOTED",
  "APPROVED",
  "IN_PROGRESS",
  "COMPLETED",
  "ARCHIVED",
];

export function QuotesManager({ quotes }: { quotes: AdminQuoteRow[] }) {
  const router = useRouter();
  const [filter, setFilter] = React.useState<"ALL" | QuoteStatus>("ALL");
  const [selected, setSelected] = React.useState<AdminQuoteRow | null>(null);
  const [saving, setSaving] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);

  const filtered = filter === "ALL" ? quotes : quotes.filter((q) => q.status === filter);

  async function savePatch(id: string, patch: Record<string, unknown>) {
    setSaving(true);
    setError(null);
    try {
      const res = await fetch(`/api/admin/quotes/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(patch),
      });
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        setError(data.error || "Save failed");
        return false;
      }
      router.refresh();
      return true;
    } catch {
      setError("Network error");
      return false;
    } finally {
      setSaving(false);
    }
  }

  return (
    <div>
      <div className="flex flex-wrap gap-2">
        {(["ALL", ...ALL_STATUSES] as const).map((s) => (
          <button
            key={s}
            type="button"
            onClick={() => setFilter(s)}
            className={cn(
              "rounded-full border px-3 py-1.5 text-xs font-semibold cursor-pointer",
              filter === s
                ? "border-slate-900 bg-slate-900 text-white"
                : "border-slate-300 bg-white text-slate-600 hover:border-slate-400"
            )}
          >
            {s === "ALL" ? "All" : QUOTE_STATUS_LABELS[s]}
          </button>
        ))}
      </div>

      {error && (
        <p className="mt-4 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {error}
        </p>
      )}

      <div className="mt-5 overflow-x-auto rounded-2xl border border-slate-200 bg-white shadow-sm">
        <table className="min-w-full divide-y divide-slate-200 text-sm">
          <thead className="bg-slate-50 text-left text-xs font-semibold uppercase tracking-wider text-slate-500">
            <tr>
              <th className="px-4 py-3">Reference</th>
              <th className="px-4 py-3">Customer</th>
              <th className="px-4 py-3">Service</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3">Amount</th>
              <th className="px-4 py-3">Date</th>
              <th className="px-4 py-3" />
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {filtered.map((q) => (
              <tr key={q.id} className="hover:bg-slate-50">
                <td className="px-4 py-3 font-mono text-xs font-semibold">{q.referenceCode}</td>
                <td className="px-4 py-3">
                  <p className="font-semibold text-slate-900">{q.customerName}</p>
                  <p className="text-xs text-slate-500">{q.phone}</p>
                </td>
                <td className="max-w-[200px] px-4 py-3 text-xs text-slate-600">{q.serviceType}</td>
                <td className="px-4 py-3">
                  <Badge tone={STATUS_TONES[q.status] ?? "slate"}>
                    {QUOTE_STATUS_LABELS[q.status]}
                  </Badge>
                </td>
                <td className="px-4 py-3 font-mono text-xs">
                  {q.quotedAmountNgn != null ? formatNgn(q.quotedAmountNgn) : "—"}
                </td>
                <td className="px-4 py-3 text-xs text-slate-500">
                  {new Date(q.createdAt).toLocaleDateString("en-NG")}
                </td>
                <td className="px-4 py-3">
                  <button
                    type="button"
                    onClick={() => setSelected(q)}
                    className="text-xs font-semibold text-amber-700 hover:underline cursor-pointer"
                  >
                    Open
                  </button>
                </td>
              </tr>
            ))}
            {filtered.length === 0 && (
              <tr>
                <td colSpan={7} className="px-4 py-8 text-center text-sm text-slate-500">
                  No quotes in this filter.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* Detail slide-over */}
      {selected && (
        <div className="fixed inset-0 z-50 flex justify-end bg-slate-950/50" onClick={() => setSelected(null)}>
          <div
            className="h-full w-full max-w-md overflow-y-auto bg-white p-6 shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between">
              <div>
                <p className="font-mono text-xs font-semibold text-slate-500">
                  {selected.referenceCode}
                </p>
                <h2 className="mt-1 text-lg font-bold text-slate-950">{selected.customerName}</h2>
                <p className="text-sm text-slate-600">
                  {selected.phone} {selected.email ? `• ${selected.email}` : ""}
                </p>
                <p className="text-xs text-slate-500">
                  {selected.city}, {selected.state} • {selected.propertyType}
                </p>
              </div>
              <button
                type="button"
                aria-label="Close"
                onClick={() => setSelected(null)}
                className="rounded-lg p-2 text-slate-500 hover:bg-slate-100 cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="mt-4 rounded-xl bg-slate-50 p-4 text-sm">
              <p className="font-semibold text-slate-900">{selected.serviceType}</p>
              {selected.message && (
                <p className="mt-2 text-xs leading-relaxed text-slate-600">{selected.message}</p>
              )}
              {selected.calculatorSnapshot != null && (
                <pre className="mt-2 overflow-x-auto rounded bg-slate-900 p-2.5 font-mono text-[10px] text-emerald-300">
                  {JSON.stringify(selected.calculatorSnapshot, null, 2)}
                </pre>
              )}
              {selected.estimatedLoadWatts != null && (
                <p className="mt-2 text-xs text-slate-600">
                  Estimated running load:{" "}
                  <span className="font-mono font-semibold">
                    {selected.estimatedLoadWatts.toLocaleString()} W
                  </span>
                </p>
              )}
            </div>

            {(() => {
              const waUrl = buildCustomerWhatsAppUrl(
                selected.phone,
                `Hello ${selected.customerName}, this is Anyipowatech101 regarding your quote ${selected.referenceCode} (${selected.serviceType}).`
              );
              return waUrl ? (
                <a
                  href={waUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-4 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-emerald-500"
                >
                  <MessageCircle className="h-4 w-4" /> Reply on WhatsApp
                </a>
              ) : (
                <p className="mt-4 rounded-xl bg-slate-100 px-4 py-2.5 text-center text-xs text-slate-500">
                  Customer phone number is not usable for WhatsApp.
                </p>
              );
            })()}

            <form
              className="mt-6 space-y-4"
              onSubmit={async (e) => {
                e.preventDefault();
                const form = new FormData(e.currentTarget);
                const amountRaw = String(form.get("quotedAmountNgn") ?? "").trim();
                const ok = await savePatch(selected.id, {
                  status: String(form.get("status")),
                  quotedAmountNgn: amountRaw ? Number(amountRaw) : null,
                  adminNotes: String(form.get("adminNotes") ?? ""),
                });
                if (ok) setSelected(null);
              }}
            >
              <div>
                <label htmlFor="status" className="mb-1.5 block text-sm font-semibold text-slate-700">
                  Status
                </label>
                <select
                  id="status"
                  name="status"
                  defaultValue={selected.status}
                  className="w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm"
                >
                  {ALL_STATUSES.map((s) => (
                    <option key={s} value={s}>
                      {QUOTE_STATUS_LABELS[s]}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label
                  htmlFor="quotedAmountNgn"
                  className="mb-1.5 block text-sm font-semibold text-slate-700"
                >
                  Quoted Amount (₦)
                </label>
                <input
                  id="quotedAmountNgn"
                  name="quotedAmountNgn"
                  type="number"
                  min={0}
                  defaultValue={selected.quotedAmountNgn ?? ""}
                  placeholder="e.g. 8500000"
                  className="w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm font-mono"
                />
              </div>
              <div>
                <label
                  htmlFor="adminNotes"
                  className="mb-1.5 block text-sm font-semibold text-slate-700"
                >
                  Internal Notes (never shown to customer)
                </label>
                <textarea
                  id="adminNotes"
                  name="adminNotes"
                  rows={3}
                  defaultValue={selected.adminNotes ?? ""}
                  className="w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm"
                />
              </div>
              <Button type="submit" disabled={saving} className="w-full">
                {saving ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" /> Saving…
                  </>
                ) : (
                  "Save Changes"
                )}
              </Button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
