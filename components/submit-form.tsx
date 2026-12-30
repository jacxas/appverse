"use client";

import { useState } from "react";

const CATEGORIES = [
  ["pwas", "Progressive Web Apps"], ["web-apps", "Web Apps"], ["ai", "AI Apps"], ["saas", "SaaS"],
  ["open-source", "Open Source Apps"], ["dev-tools", "Developer Tools"], ["browser-apps", "Browser Apps"],
  ["no-code", "No-Code Tools"], ["productivity", "Productivity Apps"], ["games", "Games"],
];

const PRICING = [["free", "Gratis"], ["freemium", "Freemium"], ["paid", "De pago"], ["subscription", "Suscripción"]];

export function SubmitForm() {
  const [form, setForm] = useState({ name: "", url: "", tagline: "", description: "", categorySlug: "web-apps", tags: "", pricing: "free", openSource: false, repoUrl: "", developerName: "", developerEmail: "" });
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [sending, setSending] = useState(false);

  function set<K extends keyof typeof form>(key: K, value: (typeof form)[K]) {
    setForm((f) => ({ ...f, [key]: value }));
  }

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setSuccess(null);
    setSending(true);
    try {
      const res = await fetch("/api/submissions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "No se pudo enviar.");
      setSuccess(data.message);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Error inesperado.");
    } finally {
      setSending(false);
    }
  }

  const inputCls = "input-base w-full px-3.5 py-2.5 text-sm";
  const labelCls = "mb-1.5 block text-xs font-medium uppercase tracking-wider text-faint";

  if (success) {
    return (
      <div className="glass rounded-2xl p-8 text-center">
        <div className="mx-auto inline-flex h-12 w-12 items-center justify-center rounded-2xl border border-success/40 bg-success/10 text-success">
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><path d="M4 12.5l5 5L20 6.5" /></svg>
        </div>
        <h2 className="mt-4 font-display text-lg font-semibold">Envío recibido</h2>
        <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-muted">{success}</p>
        <p className="mx-auto mt-1 max-w-md text-xs text-faint">Podés seguir el estado desde el Creator Studio si enviaste con sesión de desarrollador.</p>
        <div className="mt-5 flex justify-center gap-2">
          <button onClick={() => { setSuccess(null); setForm({ name: "", url: "", tagline: "", description: "", categorySlug: "web-apps", tags: "", pricing: "free", openSource: false, repoUrl: "", developerName: "", developerEmail: "" }); }} className="btn-ghost px-4 py-2 text-sm">Enviar otra</button>
          <a href="/studio" className="btn-primary px-4 py-2 text-sm">Ir al Studio</a>
        </div>
      </div>
    );
  }

  return (
    <form onSubmit={submit} className="glass space-y-5 rounded-2xl p-6">
      <div className="grid gap-4 sm:grid-cols-2">
        <label>
          <span className={labelCls}>Nombre de la app *</span>
          <input className={inputCls} value={form.name} onChange={(e) => set("name", e.target.value)} maxLength={60} required />
        </label>
        <label>
          <span className={labelCls}>URL oficial *</span>
          <input className={inputCls} value={form.url} onChange={(e) => set("url", e.target.value)} placeholder="https://…" required />
        </label>
      </div>
      <label>
        <span className={labelCls}>Frase descriptiva * (mín. 10 caracteres)</span>
        <input className={inputCls} value={form.tagline} onChange={(e) => set("tagline", e.target.value)} placeholder="En una frase: qué es y para quién" required />
      </label>
      <label>
        <span className={labelCls}>Descripción completa * (mín. 60 caracteres)</span>
        <textarea className={`${inputCls} min-h-28 resize-y`} value={form.description} onChange={(e) => set("description", e.target.value)} placeholder="Funciones reales, para quién es, qué la diferencia. Sin exageraciones." required />
      </label>
      <div className="grid gap-4 sm:grid-cols-2">
        <label>
          <span className={labelCls}>Categoría</span>
          <select className={inputCls} value={form.categorySlug} onChange={(e) => set("categorySlug", e.target.value)}>
            {CATEGORIES.map(([v, l]) => <option key={v} value={v}>{l}</option>)}
          </select>
        </label>
        <label>
          <span className={labelCls}>Modelo de precios</span>
          <select className={inputCls} value={form.pricing} onChange={(e) => set("pricing", e.target.value)}>
            {PRICING.map(([v, l]) => <option key={v} value={v}>{l}</option>)}
          </select>
        </label>
      </div>
      <label>
        <span className={labelCls}>Etiquetas (separadas por comas)</span>
        <input className={inputCls} value={form.tags} onChange={(e) => set("tags", e.target.value)} placeholder="imágenes, editor, fotos" />
      </label>
      <label className="flex items-center gap-3">
        <input type="checkbox" checked={form.openSource} onChange={(e) => set("openSource", e.target.checked)} className="h-4 w-4 accent-violet" />
        <span className="text-sm text-muted">Es open source con repositorio público</span>
      </label>
      {form.openSource && (
        <label>
          <span className={labelCls}>URL del repositorio</span>
          <input className={inputCls} value={form.repoUrl} onChange={(e) => set("repoUrl", e.target.value)} placeholder="https://github.com/…" />
        </label>
      )}
      <div className="grid gap-4 border-t border-line-soft pt-4 sm:grid-cols-2">
        <p className="text-xs leading-relaxed text-faint sm:col-span-2">
          Si no tenés sesión de desarrollador, indicá datos de contacto para la revisión. Con sesión, el envío queda asociado a tu cuenta.
        </p>
        <label>
          <span className={labelCls}>Tu nombre</span>
          <input className={inputCls} value={form.developerName} onChange={(e) => set("developerName", e.target.value)} />
        </label>
        <label>
          <span className={labelCls}>Email de contacto</span>
          <input type="email" className={inputCls} value={form.developerEmail} onChange={(e) => set("developerEmail", e.target.value)} />
        </label>
      </div>

      {error && <p className="rounded-xl border border-danger/40 bg-danger/10 px-3.5 py-2.5 text-sm text-danger">{error}</p>}

      <button type="submit" disabled={sending} className="btn-primary w-full px-6 py-3">
        {sending ? "Enviando…" : "Enviar a revisión"}
      </button>
    </form>
  );
}
