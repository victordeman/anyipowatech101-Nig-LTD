"use client";

import * as React from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { CheckCircle2, Copy, Loader2, MessageCircle } from "lucide-react";
import { NIGERIAN_STATES, SERVICE_OPTIONS } from "@/lib/company";
import { Button, buttonStyles } from "@/components/ui/Button";

const PROPERTY_TYPES = [
  "Apartment / Flat",
  "Duplex / Detached Home",
  "Estate / Multi-Unit",
  "Office / Commercial Plaza",
  "Hotel / Shortlet",
  "School / Institution",
  "Hospital / Clinic",
  "Factory / Warehouse",
  "New Building Under Construction",
];

interface SuccessState {
  referenceCode: string;
  whatsappUrl: string;
}

export function QuoteForm() {
  const searchParams = useSearchParams();
  const [submitting, setSubmitting] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);
  const [success, setSuccess] = React.useState<SuccessState | null>(null);
  const [copied, setCopied] = React.useState(false);

  const presetService =
    searchParams.get("service") ||
    (searchParams.get("package") ? `Package: ${searchParams.get("package")}` : "");
  const loadWatts = searchParams.get("load");
  const inverter = searchParams.get("inverter");
  const battery = searchParams.get("battery");
  const solar = searchParams.get("solar");

  const sizingSummary =
    inverter && battery && solar
      ? `Calculator sizing — Inverter: ${inverter}kVA, Battery: ${battery}kWh, Solar: ${(Number(solar) / 1000).toFixed(1)}kWp, Running load: ${loadWatts ?? "?"}W`
      : null;

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);
    setSubmitting(true);

    const form = new FormData(e.currentTarget);
    const payload = {
      customerName: String(form.get("customerName") ?? ""),
      phone: String(form.get("phone") ?? ""),
      email: String(form.get("email") ?? ""),
      state: String(form.get("state") ?? ""),
      city: String(form.get("city") ?? ""),
      serviceType: String(form.get("serviceType") ?? ""),
      propertyType: String(form.get("propertyType") ?? ""),
      message: String(form.get("message") ?? ""),
      honeypot: String(form.get("company") ?? ""),
      ...(loadWatts ? { estimatedLoadWatts: Number(loadWatts) } : {}),
      ...(inverter && battery && solar
        ? {
            calculatorSnapshot: {
              inverterKva: Number(inverter),
              batteryKwh: Number(battery),
              solarWatts: Number(solar),
            },
          }
        : {}),
      ...(searchParams.get("package") ? { packageSlug: searchParams.get("package")! } : {}),
    };

    try {
      const res = await fetch("/api/quotes", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Submission failed. Please try again or use WhatsApp.");
        return;
      }
      setSuccess({ referenceCode: data.referenceCode, whatsappUrl: data.whatsappUrl });
      window.scrollTo({ top: 0, behavior: "smooth" });
    } catch {
      setError("Network error. Please try again or reach us on WhatsApp.");
    } finally {
      setSubmitting(false);
    }
  }

  if (success) {
    return (
      <div className="mx-auto max-w-xl rounded-3xl border border-emerald-200 bg-emerald-50 p-8 text-center shadow-sm">
        <CheckCircle2 className="mx-auto h-12 w-12 text-emerald-600" />
        <h2 className="mt-4 text-2xl font-extrabold text-slate-950">Request Received</h2>
        <p className="mt-2 text-sm text-slate-700">
          Your reference code — keep it safe to track your quote:
        </p>
        <div className="mt-4 flex items-center justify-center gap-2">
          <span className="rounded-xl border-2 border-emerald-300 bg-white px-5 py-3 font-mono text-xl font-bold tracking-wider text-emerald-800">
            {success.referenceCode}
          </span>
          <button
            type="button"
            aria-label="Copy reference code"
            onClick={() => {
              void navigator.clipboard.writeText(success.referenceCode);
              setCopied(true);
              setTimeout(() => setCopied(false), 2000);
            }}
            className="rounded-lg border border-slate-300 bg-white p-3 text-slate-600 hover:bg-slate-100 cursor-pointer"
          >
            <Copy className="h-4 w-4" />
          </button>
        </div>
        {copied && <p className="mt-1 text-xs font-semibold text-emerald-700">Copied!</p>}

        <div className="mt-6 flex flex-col gap-2.5">
          <a
            href={success.whatsappUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-600 px-6 py-3 text-sm font-semibold text-white hover:bg-emerald-500"
          >
            <MessageCircle className="h-4 w-4" />
            Continue on WhatsApp with Reference Code
          </a>
          <Link href="/track" className={buttonStyles("outline", "md")}>
            Track Your Quote Status
          </Link>
        </div>
      </div>
    );
  }

  const inputCls =
    "w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-amber-500 focus:outline-none focus:ring-1 focus:ring-amber-500";
  const labelCls = "mb-1.5 block text-sm font-semibold text-slate-700";

  return (
    <form
      onSubmit={handleSubmit}
      className="mx-auto max-w-2xl rounded-3xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8"
    >
      {sizingSummary && (
        <div className="mb-6 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-900">
          <span className="font-bold">From your calculator:</span> {sizingSummary}
        </div>
      )}

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="customerName" className={labelCls}>
            Full Name *
          </label>
          <input id="customerName" name="customerName" required minLength={2} className={inputCls} />
        </div>
        <div>
          <label htmlFor="phone" className={labelCls}>
            Phone / WhatsApp Number *
          </label>
          <input
            id="phone"
            name="phone"
            type="tel"
            required
            placeholder="e.g. 0803 123 4567"
            className={inputCls}
          />
        </div>
        <div>
          <label htmlFor="email" className={labelCls}>
            Email (optional)
          </label>
          <input id="email" name="email" type="email" className={inputCls} />
        </div>
        <div>
          <label htmlFor="propertyType" className={labelCls}>
            Property Type *
          </label>
          <select id="propertyType" name="propertyType" required className={inputCls}>
            <option value="">Select property type…</option>
            {PROPERTY_TYPES.map((t) => (
              <option key={t} value={t}>
                {t}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label htmlFor="state" className={labelCls}>
            State *
          </label>
          <select id="state" name="state" required className={inputCls}>
            <option value="">Select state…</option>
            {NIGERIAN_STATES.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label htmlFor="city" className={labelCls}>
            City / Area *
          </label>
          <input id="city" name="city" required className={inputCls} />
        </div>
      </div>

      <div className="mt-4">
        <label htmlFor="serviceType" className={labelCls}>
          Service Required *
        </label>
        <select
          id="serviceType"
          name="serviceType"
          required
          defaultValue={
            SERVICE_OPTIONS.includes(presetService as never) ? presetService : ""
          }
          className={inputCls}
        >
          <option value="">Select a service…</option>
          {SERVICE_OPTIONS.map((s) => (
            <option key={s} value={s}>
              {s}
            </option>
          ))}
        </select>
      </div>

      {presetService && !SERVICE_OPTIONS.includes(presetService as never) && (
        <input type="hidden" name="serviceTypeNote" value={presetService} />
      )}

      <div className="mt-4">
        <label htmlFor="message" className={labelCls}>
          Project Details (optional)
        </label>
        <textarea
          id="message"
          name="message"
          rows={4}
          defaultValue={
            presetService && !SERVICE_OPTIONS.includes(presetService as never)
              ? `${presetService}\n`
              : ""
          }
          placeholder="Tell us about your property, current power setup, or timeline…"
          className={inputCls}
        />
      </div>

      {/* Honeypot — invisible to humans */}
      <div aria-hidden="true" className="absolute -left-[9999px] h-0 w-0 overflow-hidden">
        <label htmlFor="company">Company</label>
        <input id="company" name="company" type="text" tabIndex={-1} autoComplete="off" />
      </div>

      {error && (
        <p className="mt-4 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {error}
        </p>
      )}

      <Button type="submit" size="lg" disabled={submitting} className="mt-6 w-full">
        {submitting ? (
          <>
            <Loader2 className="h-4 w-4 animate-spin" /> Submitting…
          </>
        ) : (
          "Submit Quote / Site Survey Request"
        )}
      </Button>
      <p className="mt-3 text-center text-xs text-slate-500">
        No spam, no obligation. Our engineering team responds within business hours.
      </p>
    </form>
  );
}
