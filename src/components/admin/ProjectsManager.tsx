"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { Loader2, Plus } from "lucide-react";
import type { AdminProjectRow } from "@/lib/admin-store";
import { PROJECT_CATEGORY_LABELS } from "@/lib/company";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";

export function ProjectsManager({ projects }: { projects: AdminProjectRow[] }) {
  const router = useRouter();
  const [busyId, setBusyId] = React.useState<string | null>(null);
  const [showCreate, setShowCreate] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);
  const [uploading, setUploading] = React.useState(false);
  const [imageUrl, setImageUrl] = React.useState("");

  async function patchProject(id: string, patch: Record<string, unknown>) {
    setBusyId(id);
    setError(null);
    try {
      const res = await fetch("/api/admin/projects", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id, ...patch }),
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

  async function handleUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    setError(null);
    try {
      const form = new FormData();
      form.append("file", file);
      const res = await fetch("/api/admin/upload", { method: "POST", body: form });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Upload failed");
        return;
      }
      setImageUrl(data.url);
    } finally {
      setUploading(false);
    }
  }

  async function handleCreate(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);
    const form = new FormData(e.currentTarget);
    const payload = {
      slug: String(form.get("slug") ?? ""),
      title: String(form.get("title") ?? ""),
      category: String(form.get("category") ?? ""),
      location: String(form.get("location") ?? ""),
      systemSize: String(form.get("systemSize") ?? ""),
      summary: String(form.get("summary") ?? ""),
      challenge: String(form.get("challenge") ?? ""),
      solution: String(form.get("solution") ?? ""),
      ...(imageUrl ? { imageUrl, imageAlt: String(form.get("title") ?? "") } : {}),
    };
    const res = await fetch("/api/admin/projects", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    if (!res.ok) {
      const data = await res.json().catch(() => ({}));
      setError(data.error || "Create failed");
      return;
    }
    setShowCreate(false);
    setImageUrl("");
    router.refresh();
  }

  const inputCls =
    "w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-amber-500 focus:outline-none focus:ring-1 focus:ring-amber-500";

  return (
    <div>
      <div className="flex items-center justify-between">
        <p className="text-sm text-slate-600">
          {projects.length} projects ({projects.filter((p) => p.published).length} published)
        </p>
        <Button size="sm" onClick={() => setShowCreate((v) => !v)}>
          <Plus className="h-4 w-4" /> New Project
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
            <label className="mb-1 block text-xs font-semibold text-slate-700">Slug *</label>
            <input name="slug" required pattern="[a-z0-9-]+" placeholder="e.g. lekki-duplex-10kva" className={inputCls} />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700">Title *</label>
            <input name="title" required className={inputCls} />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700">Category *</label>
            <select name="category" required className={inputCls}>
              {Object.entries(PROJECT_CATEGORY_LABELS).map(([value, label]) => (
                <option key={value} value={value}>
                  {label}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700">Location *</label>
            <input name="location" required placeholder="e.g. Lekki, Lagos" className={inputCls} />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700">System Size *</label>
            <input name="systemSize" required placeholder="e.g. 10kVA / 15kWh LiFePO4" className={inputCls} />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700">
              Cover Photo (optional — upload)
            </label>
            <input type="file" accept="image/jpeg,image/png,image/webp" onChange={handleUpload} className="text-xs" />
            {uploading && <p className="mt-1 text-xs text-slate-500">Uploading…</p>}
            {imageUrl && <p className="mt-1 break-all text-xs text-emerald-700">Uploaded ✓</p>}
          </div>
          <div className="sm:col-span-2">
            <label className="mb-1 block text-xs font-semibold text-slate-700">Summary *</label>
            <textarea name="summary" required rows={2} className={inputCls} />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700">Challenge *</label>
            <textarea name="challenge" required rows={2} className={inputCls} />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700">Solution *</label>
            <textarea name="solution" required rows={2} className={inputCls} />
          </div>
          <div className="sm:col-span-2">
            <Button type="submit" size="sm">
              Create Project
            </Button>
          </div>
        </form>
      )}

      <div className="mt-5 overflow-x-auto rounded-2xl border border-slate-200 bg-white shadow-sm">
        <table className="min-w-full divide-y divide-slate-200 text-sm">
          <thead className="bg-slate-50 text-left text-xs font-semibold uppercase tracking-wider text-slate-500">
            <tr>
              <th className="px-4 py-3">Project</th>
              <th className="px-4 py-3">Category</th>
              <th className="px-4 py-3">Photos</th>
              <th className="px-4 py-3">Published</th>
              <th className="px-4 py-3">Featured</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {projects.map((p) => (
              <tr key={p.id} className="hover:bg-slate-50">
                <td className="px-4 py-3">
                  <p className="font-semibold text-slate-900">{p.title}</p>
                  <p className="font-mono text-xs text-slate-500">
                    {p.systemSize} • {p.location}
                  </p>
                </td>
                <td className="px-4 py-3">
                  <Badge tone="amber">{PROJECT_CATEGORY_LABELS[p.category]}</Badge>
                </td>
                <td className="px-4 py-3 font-mono text-xs">{p.imageCount}</td>
                <td className="px-4 py-3">
                  <button
                    type="button"
                    disabled={busyId === p.id}
                    onClick={() => patchProject(p.id, { published: !p.published })}
                    className="cursor-pointer"
                  >
                    {busyId === p.id ? (
                      <Loader2 className="h-4 w-4 animate-spin text-slate-400" />
                    ) : (
                      <Badge tone={p.published ? "emerald" : "slate"}>
                        {p.published ? "Published" : "Hidden"}
                      </Badge>
                    )}
                  </button>
                </td>
                <td className="px-4 py-3">
                  <button
                    type="button"
                    disabled={busyId === p.id}
                    onClick={() => patchProject(p.id, { featured: !p.featured })}
                    className="cursor-pointer"
                  >
                    <Badge tone={p.featured ? "blue" : "slate"}>
                      {p.featured ? "Featured" : "Standard"}
                    </Badge>
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
