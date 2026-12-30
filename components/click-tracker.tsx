"use client";

/** Enlace externo que registra el click-out antes de abrir la app real. */
export function ClickTracker({ slug, url, children, className }: { slug: string; url: string; children: React.ReactNode; className?: string }) {
  return (
    <a
      href={url}
      target="_blank"
      rel="noopener noreferrer"
      className={className}
      onClick={() => {
        fetch("/api/visit", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ slug, click: true }),
        }).catch(() => {});
      }}
    >
      {children}
    </a>
  );
}
