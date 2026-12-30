"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";

type StudioApp = {
  id: string; name: string; slug: string; category: string;
  views: number; viewsWeek: number; clicksOut: number;
  tagline: string; description: string; repoUrl: string; tags: string;
};

type StudioSubmission = { id: string; name: string; url: string; status: string; submittedAt: string; reviewNotes: string };

const STATUS_BADGES: Record<string, { label: string; cls: string }> = {
  pending: { label: "En revisión", cls: "border-warn/40 bg-warn/10 text-warn" },
  approved: { label: "Aprobada", cls: "border-success/40 bg-success/10 text-success" },
  rejected: { label: "Rechazada", cls: "border-danger/40 bg-danger/10 text-danger" },
};

function EditAppForm({ app, onDone }: { app: StudioApp; onDone: () => void }) {
  const [form, setForm] = useState({ tagline: app.tagline, description: app.description, tags: app.tags, repoUrl: app.repoUrl });
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  async function save(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setError(null);
    try {
      const res = await fetch(`/api/apps/${app.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "Error al guardar.");
      onDone();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Error inesperado.");
    } finally {
      setSaving(false);
    }
  }

  const inputCls = "input-base w-full px-3.5 py-2.5 text-sm";
  const labelCls = "mb-1.5 block text-xs font-medium uppercase tracking-wider text-faint";

  return (
    <form onSubmit={save} className="mt-4 space-y-4 rounded-xl border border-violet/30 bg-violet/5 p-4">
      <label className="block"><span className={labelCls}>Frase descriptiva</span>
        <input className={inputCls} value={form.tagline} onChange={(e) => setForm((f) => ({ ...f, tagline: e.target.value }))} /></label>
      <label className="block"><span className={labelCls}>Descripción</span>
        <textarea className={`${inputCls} min-h-24 resize-y`} value={form.description} onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))} /></label>
      <div className="grid gap-4 sm:grid-cols-2">
        <label className="block"><span className={labelCls}>Etiquetas (coma)</span>
          <input className={inputCls} value={form.tags} onChange={(e) => setForm((f) => ({ ...f, tags: e.target.value }))} /></label>
        <label className="block"><span className={labelCls}>Repositorio</span>
          <input className={inputCls} value={form.repoUrl} onChange={(e) => setForm((f) => ({ ...f, repoUrl: e.target.value }))} /></label>
      </div>
      {error && <p className="rounded-lg border border-danger/40 bg-danger/10 px-3 py-2 text-sm text-danger">{error}</p>}
      <div className="flex gap-2">
        <button type="submit" disabled={saving} className="btn-primary px-4 py-2 text-sm">{saving ? "Guardando…" : "Guardar cambios"}</button>
        <button type="button" onClick={onDone} className="btn-ghost px-4 py-2 text-sm">Cerrar</button>
      </div>
    </form>
  );
}

export function StudioDashboard({ apps, submissions }: { apps: StudioApp[]; submissions: StudioSubmission[] }) {
  const router = useRouter();
  const [editing, setEditing] = useState<string | null>(null);

  return (
    <div className="mt-10 grid gap-8">
      <section>
        <h2 className="mb-4 font-display text-lg font-semibold">Mis aplicaciones ({apps.length})</h2>
        {apps.length === 0 ? (
          <div className="glass rounded-2xl p-8 text-center text-sm text-muted">
            Todavía no tenés aplicaciones publicadas. Tus envíos aparecerán aquí una vez aprobados por el equipo de revisión.
          </div>
        ) : (
          <div className="space-y-4">
            {apps.map((a) => (
              <div key={a.id} className="glass rounded-2xl p-5">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="min-w-0">
                    <p className="flex items-center gap-2 text-sm font-semibold">
                      {a.name}
                      <span className="rounded-full border border-line bg-panel-2 px-2 py-0.5 text-[11px] text-muted">{a.category}</span>
                    </p>
                    <p className="mt-0.5 truncate text-xs text-faint">{a.tagline}</p>
                  </div>
                  <div className="flex items-center gap-4 text-sm">
                    <span className="text-center"><b className="block font-display text-lg">{a.views}</b><span className="text-[10px] text-faint">visitas</span></span>
                    <span className="text-center"><b className="block font-display text-lg">{a.clicksOut}</b><span className="text-[10px] text-faint">aperturas</span></span>
                    <Link href={`/apps/${a.slug}`} className="btn-ghost px-3 py-1.5 text-xs">Ver ficha</Link>
                    <button onClick={() => setEditing(editing === a.id ? null : a.id)} className="btn-ghost px-3 py-1.5 text-xs">Editar</button>
                  </div>
                </div>
                {editing === a.id && <EditAppForm app={a} onDone={() => { setEditing(null); router.refresh(); }} />}
              </div>
            ))}
          </div>
        )}
      </section>

      <section>
        <h2 className="mb-4 font-display text-lg font-semibold">Mis envíos ({submissions.length})</h2>
        {submissions.length === 0 ? (
          <div className="glass rounded-2xl p-8 text-center text-sm text-muted">
            No hay envíos en revisión. <Link href="/submit" className="text-cyan hover:underline">Publicar una app →</Link>
          </div>
        ) : (
          <ul className="glass divide-y divide-line-soft rounded-2xl">
            {submissions.map((s) => {
              const badge = STATUS_BADGES[s.status] ?? STATUS_BADGES.pending;
              return (
                <li key={s.id} className="p-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="min-w-0">
                      <p className="text-sm font-semibold">{s.name}</p>
                      <p className="truncate text-xs text-faint">{s.url}</p>
                    </div>
                    <div className="flex items-center gap-3">
                      <span className={`rounded-full border px-2.5 py-0.5 text-[11px] font-medium ${badge.cls}`}>{badge.label}</span>
                      <span className="text-xs text-faint">{s.submittedAt}</span>
                    </div>
                  </div>
                  {s.reviewNotes && <p className="mt-2 rounded-lg border border-line-soft bg-panel-2/50 px-3 py-2 text-xs text-muted">Revisión: {s.reviewNotes}</p>}
                </li>
              );
            })}
          </ul>
        )}
      </section>
    </div>
  );
}
