"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

export function StudioAuth() {
  const router = useRouter();
  const [mode, setMode] = useState<"login" | "register">("register");
  const [form, setForm] = useState({ name: "", email: "", password: "" });
  const [error, setError] = useState<string | null>(null);
  const [sending, setSending] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setSending(true);
    try {
      const res = await fetch(`/api/auth/${mode}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "Error de autenticación.");
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Error inesperado.");
    } finally {
      setSending(false);
    }
  }

  const inputCls = "input-base w-full px-3.5 py-2.5 text-sm";
  const labelCls = "mb-1.5 block text-xs font-medium uppercase tracking-wider text-faint";

  return (
    <div className="glass rounded-2xl p-6">
      <div className="mb-5 flex gap-2">
        <button onClick={() => setMode("register")} className={`flex-1 rounded-xl px-4 py-2 text-sm ${mode === "register" ? "btn-primary" : "btn-ghost"}`}>
          Crear cuenta
        </button>
        <button onClick={() => setMode("login")} className={`flex-1 rounded-xl px-4 py-2 text-sm ${mode === "login" ? "btn-primary" : "btn-ghost"}`}>
          Iniciar sesión
        </button>
      </div>
      <form onSubmit={submit} className="space-y-4">
        {mode === "register" && (
          <label className="block">
            <span className={labelCls}>Nombre o estudio</span>
            <input className={inputCls} value={form.name} onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))} required />
          </label>
        )}
        <label className="block">
          <span className={labelCls}>Email</span>
          <input type="email" className={inputCls} value={form.email} onChange={(e) => setForm((f) => ({ ...f, email: e.target.value }))} required />
        </label>
        <label className="block">
          <span className={labelCls}>Contraseña (mín. 8 caracteres)</span>
          <input type="password" className={inputCls} value={form.password} onChange={(e) => setForm((f) => ({ ...f, password: e.target.value }))} minLength={8} required />
        </label>
        {error && <p className="rounded-xl border border-danger/40 bg-danger/10 px-3.5 py-2.5 text-sm text-danger">{error}</p>}
        <button type="submit" disabled={sending} className="btn-primary w-full py-3 text-sm">
          {sending ? "Procesando…" : mode === "register" ? "Crear cuenta de desarrollador" : "Entrar al Studio"}
        </button>
        <p className="text-xs leading-relaxed text-faint">
          Las contraseñas se almacenan cifradas con scrypt. Las sesiones usan tokens firmados HMAC en cookies httpOnly.
        </p>
      </form>
    </div>
  );
}
