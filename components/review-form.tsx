"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

export function ReviewForm({ slug }: { slug: string }) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [name, setName] = useState("");
  const [rating, setRating] = useState(5);
  const [body, setBody] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [sending, setSending] = useState(false);
  const [done, setDone] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    if (name.trim().length < 2) return setError("Indica un nombre o alias para tu reseña.");
    if (body.trim().length < 20) return setError("La reseña debe tener al menos 20 caracteres para ser útil.");
    setSending(true);
    try {
      const res = await fetch("/api/reviews", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ slug, authorName: name.trim(), rating, body: body.trim() }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "No se pudo publicar la reseña.");
      setDone(true);
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Error inesperado.");
    } finally {
      setSending(false);
    }
  }

  if (!open) {
    return (
      <button onClick={() => setOpen(true)} className="btn-ghost w-full px-4 py-2.5 text-sm font-medium">
        Escribir una reseña
      </button>
    );
  }

  if (done) {
    return (
      <div className="rounded-xl border border-success/40 bg-success/10 p-4 text-sm text-success">
        Reseña publicada. Gracias por aportar a la comunidad.
      </div>
    );
  }

  return (
    <form onSubmit={submit} className="glass space-y-3 rounded-xl p-4">
      <div className="flex items-center justify-between">
        <h3 className="text-sm font-semibold">Tu reseña verificable</h3>
        <button type="button" onClick={() => setOpen(false)} className="text-xs text-faint hover:text-text">Cancelar</button>
      </div>
      <div className="flex items-center gap-2" role="radiogroup" aria-label="Puntuación">
        {[1, 2, 3, 4, 5].map((v) => (
          <button
            key={v}
            type="button"
            role="radio"
            aria-checked={rating === v}
            onClick={() => setRating(v)}
            className="rounded-lg px-2 py-1 text-sm"
            style={{ color: v <= rating ? "#fbbf24" : "#3a3a55" }}
            aria-label={`${v} estrellas`}
          >
            ★
          </button>
        ))}
        <span className="text-xs text-faint">{rating}/5</span>
      </div>
      <input
        className="input-base w-full px-3 py-2 text-sm"
        placeholder="Tu nombre o alias"
        value={name}
        onChange={(e) => setName(e.target.value)}
        maxLength={60}
      />
      <textarea
        className="input-base min-h-24 w-full resize-y px-3 py-2 text-sm"
        placeholder="¿Qué hace bien esta app? ¿Qué no? Sé específico y honesto."
        value={body}
        onChange={(e) => setBody(e.target.value)}
        maxLength={2000}
      />
      {error && <p className="rounded-lg border border-danger/40 bg-danger/10 px-3 py-2 text-xs text-danger">{error}</p>}
      <button type="submit" disabled={sending} className="btn-primary w-full px-4 py-2.5 text-sm">
        {sending ? "Publicando…" : "Publicar reseña"}
      </button>
    </form>
  );
}
