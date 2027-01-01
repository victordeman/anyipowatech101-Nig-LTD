"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { Loader2, Plus, Star } from "lucide-react";
import type { AdminTestimonialRow } from "@/lib/admin-store";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";

export function TestimonialsManager({ testimonials }: { testimonials: AdminTestimonialRow[] }) {
  const router = useRouter();
  const [busyId, setBusyId] = React.useState<string | null>(null);
  const [showCreate, setShowCreate] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);

  async function togglePublish(id: string, published: boolean) {
    setBusyId(id);
    setError(null);
    try {
      const res = await fetch("/api/admin/testimonials", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id, published }),
      });
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        setError(data.error || "Update failed");
      }
      router.refresh();
    } finally {
      setBusyId(null);
    }
  }

  async function handleCreate(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);
    const form = new FormData(e.currentTarget);
    const res = await fetch("/api/admin/testimonials", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        clientName: String(form.get("clientName") ?? ""),
        roleOrLocation: String(form.get("roleOrLocation") ?? ""),
        quote: String(form.get("quote") ?? ""),
        rating: Number(form.get("rating") ?? 5),
      }),
    });
    if (!res.ok) {
      const data = await res.json().catch(() => ({}));
      setError(data.error || "Create failed");
      return;
    }
    setShowCreate(false);
    router.refresh();
  }

  const inputCls =
    "w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-amber-500 focus:outline-none focus:ring-1 focus:ring-amber-500";

  return (
    <div>
      <div className="flex items-center justify-between">
        <p className="text-sm text-slate-600">
          {testimonials.length} testimonials (
          {testimonials.filter((t) => t.published).length} published)
        </p>
        <Button size="sm" onClick={() => setShowCreate((v) => !v)}>
          <Plus className="h-4 w-4" /> Add Testimonial
        </Button>
      </div>

      {error && (
        <p className="mt-4 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {error}
        </p>
      )}

      {showCreate && (
        <form
          onSubmit={handleCreate}
          className="mt-5 grid gap-3 rounded-2xl border border-amber-200 bg-amber-50/60 p-5 sm:grid-cols-2"
        >
          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700">Client Name *</label>
            <input name="clientName" required className={inputCls} />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700">
              Role / Location *
            </label>
            <input name="roleOrLocation" required placeholder="e.g. Homeowner, Lekki" className={inputCls} />
          </div>
          <div className="sm:col-span-2">
            <label className="mb-1 block text-xs font-semibold text-slate-700">Quote *</label>
            <textarea name="quote" required rows={3} className={inputCls} />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700">Rating</label>
            <select name="rating" defaultValue="5" className={inputCls}>
              {[5, 4, 3, 2, 1].map((r) => (
                <option key={r} value={r}>
                  {r} stars
                </option>
              ))}
            </select>
          </div>
          <div className="flex items-end">
            <Button type="submit" size="sm">
              Create
            </Button>
          </div>
        </form>
      )}

      <div className="mt-5 grid gap-4 md:grid-cols-2">
        {testimonials.map((t) => (
          <div key={t.id} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="text-sm font-bold text-slate-950">{t.clientName}</p>
                <p className="text-xs text-slate-500">{t.roleOrLocation}</p>
                <div className="mt-1 flex gap-0.5">
                  {Array.from({ length: t.rating }).map((_, i) => (
                    <Star key={i} className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
                  ))}
                </div>
              </div>
              <button
                type="button"
                disabled={busyId === t.id}
                onClick={() => togglePublish(t.id, !t.published)}
                className="shrink-0 cursor-pointer"
              >
                {busyId === t.id ? (
                  <Loader2 className="h-4 w-4 animate-spin text-slate-400" />
                ) : (
                  <Badge tone={t.published ? "emerald" : "slate"}>
                    {t.published ? "Published" : "Hidden"}
                  </Badge>
                )}
              </button>
            </div>
            <p className="mt-3 text-sm leading-relaxed text-slate-600">&ldquo;{t.quote}&rdquo;</p>
          </div>
        ))}
      </div>
    </div>
  );
}
