"use client";

import * as React from "react";
import { CheckCircle2, Circle, Loader2, Search } from "lucide-react";
import { QUOTE_STATUS_LABELS, cn, formatNgn } from "@/lib/company";
import type { QuoteStatus } from "@prisma/client";
import { Button } from "@/components/ui/Button";

const STATUS_ORDER: QuoteStatus[] = [
  "NEW",
  "SURVEY_SCHEDULED",
  "QUOTED",
  "APPROVED",
  "IN_PROGRESS",
  "COMPLETED",
];

interface TrackData {
  referenceCode: string;
  customerName: string;
  serviceType: string;
  status: QuoteStatus;
  quotedAmountNgn: number | null;
  createdAt: string;
}

export function TrackQuoteForm() {
  const [submitting, setSubmitting] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);
  const [result, setResult] = React.useState<TrackData | null>(null);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);
    setResult(null);
    setSubmitting(true);

    const form = new FormData(e.currentTarget);
    try {
      const res = await fetch("/api/quotes/track", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          referenceCode: String(form.get("referenceCode") ?? ""),
          verification: String(form.get("verification") ?? ""),
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Lookup failed. Please try again.");
        return;
      }
      setResult(data);
    } catch {
      setError("Network error. Please try again.");
    } finally {
      setSubmitting(false);
    }
  }

  const inputCls =
    "w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-amber-500 focus:outline-none focus:ring-1 focus:ring-amber-500";
  const labelCls = "mb-1.5 block text-sm font-semibold text-slate-700";

  return (
    <div className="mx-auto max-w-xl">
      <form
        onSubmit={handleSubmit}
        className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8"
      >
        <div>
          <label htmlFor="referenceCode" className={labelCls}>
            Reference Code *
          </label>
          <input
            id="referenceCode"
            name="referenceCode"
            required
            placeholder="e.g. APW-2027-XXXX"
            className={cn(inputCls, "font-mono uppercase")}
          />
        </div>
        <div className="mt-4">
          <label htmlFor="verification" className={labelCls}>
            Phone Number (last 4 digits or full) or Email *
          </label>
          <input
            id="verification"
            name="verification"
            required
            placeholder="e.g. 4567 or you@email.com"
            className={inputCls}
          />
        </div>

        {error && (
          <p className="mt-4 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
            {error}
          </p>
        )}

        <Button type="submit" size="lg" disabled={submitting} className="mt-6 w-full">
          {submitting ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" /> Checking…
            </>
          ) : (
            <>
              <Search className="h-4 w-4" /> Track My Quote
            </>
          )}
        </Button>
      </form>

      {result && (
        <div className="mt-8 rounded-3xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <p className="text-xs font-semibold uppercase tracking-widest text-slate-500">
                {result.referenceCode}
              </p>
              <h2 className="mt-1 text-lg font-bold text-slate-950">
                {result.serviceType}
              </h2>
              <p className="text-sm text-slate-600">For {result.customerName}</p>
            </div>
            {result.quotedAmountNgn != null && (
              <div className="rounded-xl bg-amber-50 px-4 py-2.5 text-right">
                <p className="text-[10px] font-semibold uppercase tracking-widest text-amber-700">
                  Quoted Amount
                </p>
                <p className="font-mono text-lg font-bold text-amber-800">
                  {formatNgn(result.quotedAmountNgn)}
                </p>
              </div>
            )}
          </div>

          <ol className="mt-6 space-y-3">
            {STATUS_ORDER.map((step) => {
              const currentIndex = STATUS_ORDER.indexOf(result.status);
              const stepIndex = STATUS_ORDER.indexOf(step);
              const done = stepIndex <= currentIndex;
              const isCurrent = stepIndex === currentIndex;
              return (
                <li key={step} className="flex items-center gap-3">
                  {done ? (
                    <CheckCircle2
                      className={cn(
                        "h-5 w-5 shrink-0",
                        isCurrent ? "text-amber-600" : "text-emerald-600"
                      )}
                    />
                  ) : (
                    <Circle className="h-5 w-5 shrink-0 text-slate-300" />
                  )}
                  <span
                    className={cn(
                      "text-sm",
                      done ? "font-semibold text-slate-900" : "text-slate-400",
                      isCurrent && "text-amber-700"
                    )}
                  >
                    {QUOTE_STATUS_LABELS[step]}
                  </span>
                </li>
              );
            })}
          </ol>

          <p className="mt-6 border-t border-slate-100 pt-4 text-xs text-slate-500">
            Submitted{" "}
            {new Date(result.createdAt).toLocaleDateString("en-NG", {
              day: "numeric",
              month: "long",
              year: "numeric",
            })}
            . Questions? Message us on WhatsApp with your reference code.
          </p>
        </div>
      )}
    </div>
  );
}
