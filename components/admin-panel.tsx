"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

type Pending = {
  id: string; name: string; url: string; tagline: string; description: string;
  categorySlug: string; tags: string; pricing: string; openSource: boolean;
  repoUrl: string; by: string; byName: string; submittedAt: string;
};

type Decided = { id: string; name: string; status: string; reviewNotes: string; decidedAt: string };

const PRICING_LABELS: Record<string, string> = { free: "Gratis", freemium: "Freemium", paid: "De pago", subscription: "Suscripción" };

function parseTagList(raw: string): string[] {
  try {
    const v = JSON.parse(raw);
    return Array.isArray(v) ? v : [];
  } catch {
    return [];
  }
}

export function AdminPanel({ pending, decided, categories }: { pending: Pending[]; decided: Decided[]; categories: { slug: string; name: string }[] }) {
  const router = useRouter();
  const [notes, setNotes] = useState<Record<string, string>>({});
  const [error, setError] = useState<string | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);

  async function decide(id: string, action: "approve" | "reject") {
    setBusyId(id);
    setError(null);
    try {
      const res = await fetch(`/api/submissions/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action, notes: notes[id] ?? "" }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "Error al procesar.");
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Error inesperado.");
    } finally {
      setBusyId(null);
    }
  }

  return (
    <div className="mt-10 space-y-10">
      <section>
        <h2 className="mb-4 font-display text-lg font-semibold">Cola de revisión ({pending.length})</h2>
        {pending.length === 0 ? (
          <div className="glass rounded-2xl p-8 text-center text-sm text-muted">
            No hay envíos pendientes. La cola se llena con los formularios de /submit.
          </div>
        ) : (
          <div className="space-y-4">
            {error && <p className="rounded-xl border border-danger/40 bg-danger/10 px-3.5 py-2.5 text-sm text-danger">{error}</p>}
            {pending.map((s) => (
              <article key={s.id} className="glass rounded-2xl p-5">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="min-w-0">
                    <h3 className="font-display text-base font-semibold">{s.name}</h3>
                    <a href={s.url} target="_blank" rel="noopener noreferrer" className="text-xs text-cyan hover:underline">{s.url} ↗</a>
                  </div>
                  <div className="text-right text-xs text-faint">
                    <p>por {s.byName}</p>
                    <p>{s.submittedAt}</p>
                  </div>
                </div>
                <p className="mt-3 text-sm text-muted">{s.tagline}</p>
                <p className="mt-2 line-clamp-3 text-sm leading-relaxed text-faint">{s.description}</p>
                <div className="mt-3 flex flex-wrap gap-2 text-[11px]">
                  <span className="rounded-full border border-line bg-panel-2 px-2.5 py-1 text-muted">{PRICING_LABELS[s.pricing] ?? s.pricing}</span>
                  <span className="rounded-full border border-line bg-panel-2 px-2.5 py-1 text-muted">categoría: {s.categorySlug || "sin asignar"}</span>
                  {s.openSource && <span className="rounded-full border border-success/40 bg-success/10 px-2.5 py-1 text-success">open source</span>}
                  {parseTagList(s.tags).map((t) => (
                    <span key={t} className="rounded-full border border-line bg-panel-2 px-2.5 py-1 text-muted">#{t}</span>
                  ))}
                </div>
                <div className="mt-4 space-y-3 border-t border-line-soft pt-4">
                  <label className="block">
                    <span className="mb-1.5 block text-xs font-medium uppercase tracking-wider text-faint">Notas de revisión (visibles al desarrollador)</span>
                    <textarea
                      className="input-base min-h-16 w-full resize-y px-3 py-2 text-sm"
                      value={notes[s.id] ?? ""}
                      onChange={(e) => setNotes((n) => ({ ...n, [s.id]: e.target.value }))}
                      placeholder="Motivo del rechazo, observaciones, criterio de categoría…"
                    />
                  </label>
                  <div className="flex gap-2">
                    <button onClick={() => decide(s.id, "approve")} disabled={busyId === s.id} className="btn-primary px-4 py-2 text-sm disabled:opacity-60">
                      Aprobar y publicar
                    </button>
                    <button onClick={() => decide(s.id, "reject")} disabled={busyId === s.id} className="btn-ghost border-danger/40 px-4 py-2 text-sm text-danger disabled:opacity-60">
                      Rechazar
                    </button>
                    {busyId === s.id && <span className="self-center text-xs text-faint">Procesando…</span>}
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>

      <section>
        <h2 className="mb-4 font-display text-lg font-semibold">Decisiones recientes</h2>
        {decided.length === 0 ? (
          <div className="glass rounded-2xl p-6 text-sm text-faint">Todavía no se procesó ningún envío.</div>
        ) : (
          <ul className="glass divide-y divide-line-soft rounded-2xl">
            {decided.map((s) => (
              <li key={s.id} className="flex flex-wrap items-center justify-between gap-2 p-4 text-sm">
                <span className="font-medium">{s.name}</span>
                <span className="flex items-center gap-3">
                  <span className={`rounded-full border px-2.5 py-0.5 text-[11px] ${s.status === "approved" ? "border-success/40 bg-success/10 text-success" : "border-danger/40 bg-danger/10 text-danger"}`}>
                    {s.status === "approved" ? "Aprobada" : "Rechazada"}
                  </span>
                  <span className="text-xs text-faint">{s.decidedAt}</span>
                </span>
                {s.reviewNotes && <p className="w-full text-xs text-muted">{s.reviewNotes}</p>}
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
