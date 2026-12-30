import Link from "next/link";
import { AppverseLogo } from "@/components/logo";

export function Footer() {
  return (
    <footer className="border-t border-line bg-bg-soft">
      <div className="mx-auto grid w-full max-w-6xl gap-8 px-4 py-12 sm:px-6 md:grid-cols-4">
        <div>
          <AppverseLogo />
          <p className="mt-3 max-w-xs text-sm leading-relaxed text-muted">
            The Universe of Web Apps. Descubrimiento inteligente, datos técnicos verificados y herramientas para desarrolladores.
          </p>
        </div>
        <div>
          <h3 className="text-sm font-semibold text-text">Producto</h3>
          <ul className="mt-3 space-y-2 text-sm text-muted">
            <li><Link href="/apps" className="hover:text-text">Explorar catálogo</Link></li>
            <li><Link href="/collections" className="hover:text-text">Colecciones</Link></li>
            <li><Link href="/rankings" className="hover:text-text">Rankings</Link></li>
            <li><Link href="/compare" className="hover:text-text">Comparador</Link></li>
          </ul>
        </div>
        <div>
          <h3 className="text-sm font-semibold text-text">Desarrolladores</h3>
          <ul className="mt-3 space-y-2 text-sm text-muted">
            <li><Link href="/submit" className="hover:text-text">Publicar aplicación</Link></li>
            <li><Link href="/studio" className="hover:text-text">Creator Studio</Link></li>
            <li><Link href="/verification" className="hover:text-text">Metodología de verificación</Link></li>
            <li><Link href="/api/apps?q=pwa&limit=5" className="hover:text-text">API pública</Link></li>
          </ul>
        </div>
        <div>
          <h3 className="text-sm font-semibold text-text">Plataforma</h3>
          <ul className="mt-3 space-y-2 text-sm text-muted">
            <li><Link href="/about" className="hover:text-text">Acerca de APPVERSE</Link></li>
            <li><Link href="/admin" className="hover:text-text">Administración</Link></li>
            <li><Link href="/favorites" className="hover:text-text">Mis favoritos</Link></li>
            <li><Link href="/rankings?view=emerging" className="hover:text-text">Apps emergentes</Link></li>
          </ul>
        </div>
      </div>
      <div className="border-t border-line-soft py-5">
        <div className="mx-auto flex w-full max-w-6xl flex-wrap items-center justify-center gap-x-4 gap-y-2 px-4 text-xs text-faint">
          <span>APPVERSE v0.3 · Cada registro incluye procedencia y fecha de verificación</span>
          <span className="text-line">·</span>
          <Link href="/about" className="hover:text-muted">Acerca de</Link>
          <Link href="/verification" className="hover:text-muted">Metodología</Link>
          <Link href="/privacy" className="hover:text-muted">Privacidad</Link>
          <Link href="/terms" className="hover:text-muted">Términos</Link>
          <a href="/feed.xml" className="hover:text-muted" title="Feed RSS de novedades">RSS</a>
        </div>
      </div>
    </footer>
  );
}
