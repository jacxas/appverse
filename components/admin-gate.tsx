"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

export function AdminGate() {
  const router = useRouter();
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [sending, setSending] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setSending(true);
    setError(null);
    try {
      const res = await fetch("/api/auth/admin", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ password }),
      });
      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error ?? "Error de autenticación.");
      }
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Error inesperado.");
    } finally {
      setSending(false);
    }
  }

  return (
    <form onSubmit={submit} className="glass space-y-4 rounded-2xl p-6">
      <label className="block">
        <span className="mb-1.5 block text-xs font-medium uppercase tracking-wider text-faint">Contraseña de administración</span>
        <input
          type="password"
          className="input-base w-full px-3.5 py-2.5 text-sm"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          required
        />
      </label>
      {error && <p className="rounded-xl border border-danger/40 bg-danger/10 px-3.5 py-2.5 text-sm text-danger">{error}</p>}
      <button type="submit" disabled={sending} className="btn-primary w-full py-3 text-sm">
        {sending ? "Verificando…" : "Entrar"}
      </button>
      <p className="text-xs leading-relaxed text-faint">
        Entorno sandbox: la contraseña por defecto es <code className="rounded bg-panel-2 px-1.5 py-0.5 text-cyan">appverse-admin</code>.
        Definí <code className="rounded bg-panel-2 px-1.5 py-0.5">ADMIN_PASSWORD</code> en producción.
      </p>
    </form>
  );
}
