import Link from "next/link";

export function Pagination({ page, pages, buildHref }: { page: number; pages: number; buildHref: (p: number) => string }) {
  if (pages <= 1) return null;
  const nums = Array.from({ length: pages }, (_, i) => i + 1).filter((n) => n === 1 || n === pages || Math.abs(n - page) <= 1);
  return (
    <nav className="mt-10 flex items-center justify-center gap-1.5" aria-label="Paginación">
      {page > 1 && (
        <Link href={buildHref(page - 1)} className="btn-ghost px-3 py-2 text-sm">← Anterior</Link>
      )}
      {nums.map((n, i) => (
        <span key={n} className="flex items-center gap-1.5">
          {i > 0 && n - nums[i - 1] > 1 && <span className="px-1 text-faint">…</span>}
          <Link
            href={buildHref(n)}
            aria-current={n === page ? "page" : undefined}
            className={`rounded-xl px-3.5 py-2 text-sm ${n === page ? "btn-primary" : "btn-ghost"}`}
          >
            {n}
          </Link>
        </span>
      ))}
      {page < pages && (
        <Link href={buildHref(page + 1)} className="btn-ghost px-3 py-2 text-sm">Siguiente →</Link>
      )}
    </nav>
  );
}
