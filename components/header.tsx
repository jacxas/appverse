"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { AppverseLogo } from "@/components/logo";

const NAV = [
  { href: "/apps", label: "Explorar" },
  { href: "/collections", label: "Colecciones" },
  { href: "/rankings", label: "Rankings" },
  { href: "/compare", label: "Comparar" },
  { href: "/studio", label: "Creator Studio" },
];

export function Header() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 border-b border-line bg-bg/80 backdrop-blur-xl">
      <div className="mx-auto flex h-16 w-full max-w-6xl items-center justify-between px-4 sm:px-6">
        <Link href="/" aria-label="APPVERSE — inicio" onClick={() => setOpen(false)}>
          <AppverseLogo />
        </Link>

        <nav className="hidden items-center gap-1 md:flex">
          {NAV.map((item) => {
            const active = pathname === item.href || pathname.startsWith(item.href + "/");
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`rounded-lg px-3 py-2 text-sm transition-colors ${
                  active ? "bg-panel-2 text-text" : "text-muted hover:text-text"
                }`}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="flex items-center gap-2">
          <Link href="/submit" className="btn-primary hidden px-4 py-2 text-sm md:inline-flex">
            Publicar app
          </Link>
          <button
            aria-label="Abrir menú"
            aria-expanded={open}
            className="btn-ghost inline-flex h-10 w-10 items-center justify-center md:hidden"
            onClick={() => setOpen((v) => !v)}
          >
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
              {open ? <path d="M18 6 6 18M6 6l12 12" /> : <path d="M4 7h16M4 12h16M4 17h16" />}
            </svg>
          </button>
        </div>
      </div>

      {open && (
        <nav className="border-t border-line bg-bg-soft px-4 py-3 md:hidden">
          <div className="flex flex-col gap-1">
            {NAV.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className="rounded-lg px-3 py-2.5 text-sm text-muted hover:bg-panel-2 hover:text-text"
                onClick={() => setOpen(false)}
              >
                {item.label}
              </Link>
            ))}
            <Link href="/submit" className="btn-primary mt-2 px-4 py-2.5 text-center text-sm" onClick={() => setOpen(false)}>
              Publicar app
            </Link>
          </div>
        </nav>
      )}
    </header>
  );
}
