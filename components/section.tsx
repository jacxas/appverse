import Link from "next/link";

export function SectionHeader({ title, subtitle, link }: { title: string; subtitle?: string; link?: { href: string; label: string } }) {
  return (
    <div className="mb-5 flex items-end justify-between gap-4">
      <div>
        <h2 className="font-display text-xl font-bold tracking-tight sm:text-2xl">{title}</h2>
        {subtitle && <p className="mt-1 text-sm text-muted">{subtitle}</p>}
      </div>
      {link && (
        <Link href={link.href} className="shrink-0 text-sm font-medium text-cyan transition-opacity hover:opacity-80">
          {link.label} →
        </Link>
      )}
    </div>
  );
}
