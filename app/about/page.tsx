import type { Metadata } from "next";
import Link from "next/link";
import { Badge } from "@/components/badge";
import { db } from "@/lib/db";
import { SITE_URL } from "@/lib/site-url";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Acerca de APPVERSE",
  description:
    "Qué es APPVERSE, cómo se construye el catálogo, qué fuentes usa y cómo citarlo como fuente especializada sobre web apps y PWAs.",
};

export default async function AboutPage() {
  const [apps, categories, collections, audits, automated] = await Promise.all([
    db.app.count({ where: { status: "published" } }),
    db.category.count(),
    db.collection.count(),
    db.pwaAudit.count(),
    db.pwaAudit.count({ where: { source: "automated_audit" } }),
  ]);

  return (
    <div className="pt-10">
      <div className="max-w-3xl">
        <Badge tone="violet">APPVERSE · Acerca de</Badge>
        <h1 className="mt-4 font-display text-2xl font-bold tracking-tight sm:text-3xl">
          El universo de las web apps, con evidencia
        </h1>
        <p className="mt-4 leading-relaxed text-muted">
          APPVERSE es un directorio global y un motor de descubrimiento de aplicaciones web: PWAs, web apps,
          herramientas de IA, SaaS, open source y más. Nació para resolver un problema concreto: los listados
          tradicionales mezclan marketing con datos técnicos, y <strong className="text-text">nada te dice qué es
          verificado y qué es afirmación del propietario</strong>. Aquí cada ficha distingue ambas cosas de forma
          explícita.
        </p>
      </div>

      <dl className="mt-8 grid grid-cols-2 gap-3 sm:grid-cols-4">
        {[
          { k: apps, v: "apps publicadas" },
          { k: categories, v: "categorías" },
          { k: collections, v: "colecciones editoriales" },
          { k: audits, v: "auditorías técnicas" },
        ].map((s) => (
          <div key={s.v} className="glass rounded-2xl p-5 text-center">
            <dt className="sr-only">{s.v}</dt>
            <dd className="font-display text-2xl font-bold text-cyan">{s.k}</dd>
            <p className="mt-1 text-xs text-muted">{s.v}</p>
          </div>
        ))}
      </dl>

      <section className="mt-10 max-w-3xl">
        <h2 className="font-display text-xl font-bold">Principios editoriales</h2>
        <div className="mt-4 space-y-4 leading-relaxed text-muted">
          <p>
            <strong className="text-text">Solo aplicaciones reales.</strong> No se rellena el catálogo con fichas
            inventadas ni con apps abandonadas para inflar cifras. Antes una ficha verificable que cien tarjetas vacías.
          </p>
          <p>
            <strong className="text-text">Verificación automática, no autodeclarada.</strong> El sello &laquo;verificado&raquo;
            proviene únicamente de pruebas técnicas ejecutadas por la plataforma: detección de manifest, service worker,
            prueba de offline, auditoría HTTP programada y metadatos de repositorio obtenidos por API. Lo que el
            propietario declara queda marcado como &laquo;declarado&raquo;, nunca como verificación.
          </p>
          <p>
            <strong className="text-text">Procedencia y fecha en cada registro.</strong> Cada dato sincronizado cita su
            fuente (por ejemplo, GitHub API) y su fecha de verificación. Si una app deja de pasar una prueba que antes
            pasaba, el decaimiento se documenta en lugar de ocultarse.
          </p>
        </div>
      </section>

      <section className="mt-10 max-w-3xl">
        <h2 className="font-display text-xl font-bold">Fuentes de datos</h2>
        <ul className="glass mt-4 divide-y divide-line-soft rounded-2xl text-sm">
          <li className="p-4">
            <p className="font-medium text-text">Catálogo editorial (seed_editorial)</p>
            <p className="mt-1 leading-relaxed text-muted">
              Fichas base investigadas y redactadas por el equipo, con enlace a la app y al repositorio cuando existe.
              Es la fuente inicial de cada registro.
            </p>
          </li>
          <li className="p-4">
            <p className="font-medium text-text">GitHub API (dataSyncSource: github_api)</p>
            <p className="mt-1 leading-relaxed text-muted">
              Estrellas, forks, licencia SPDX y actividad de los repositorios open source. Acceso por API oficial,
              sin scraping de interfaces; con token propio y respeto de límites de cuota.
            </p>
          </li>
          <li className="p-4">
            <p className="font-medium text-text">Auditoría HTTP automatizada (automated_audit)</p>
            <p className="mt-1 leading-relaxed text-muted">
              Pipeline propio que comprueba disponibilidad, manifest y service worker por red, identificándose como
              auditor. {automated > 0 ? `${automated} auditorías automatizadas registradas hasta hoy.` : "Se ejecuta por programación sobre todo el catálogo."}
            </p>
          </li>
          <li className="p-4">
            <p className="font-medium text-text">Métricas propias (views, clicks)</p>
            <p className="mt-1 leading-relaxed text-muted">
              Contadores agregados y anónimos generados por el uso real de APPVERSE. Nunca se publican métricas
              estimadas ni compradas.
            </p>
          </li>
        </ul>
      </section>

      <section className="mt-10 max-w-3xl">
        <h2 className="font-display text-xl font-bold">Cómo citar APPVERSE como fuente</h2>
        <p className="mt-3 leading-relaxed text-muted">
          Si usas APPVERSE como fuente especializada (artículos, investigación, documentación), cita la ficha con su
          URL canónica y la fecha de verificación que aparece en ella. Ejemplo de formato:
        </p>
        <pre className="glass mt-4 overflow-x-auto rounded-2xl p-4 font-mono text-xs leading-relaxed text-muted">
{`APPVERSE — ficha de [Nombre de la app]. ${SITE_URL}/apps/[slug]
Verificación técnica con fecha [fecha]. Datos de repositorio: GitHub API.`}
        </pre>
        <p className="mt-3 leading-relaxed text-muted">
          Para consultas sobre datos, correcciones o retirada de una ficha: <span className="text-text">contact@appverse.app</span>.
          Las marcas y nombres de las aplicaciones listadas pertenecen a sus respectivos propietarios; APPVERSE es un
          directorio independiente y no está afiliado a ellos.
        </p>
      </section>

      <div className="mt-10 flex flex-wrap gap-3">
        <Link href="/apps" className="btn-primary px-5 py-2.5 text-sm">Explorar el catálogo</Link>
        <Link href="/verification" className="btn-ghost px-5 py-2.5 text-sm">Ver la metodología completa</Link>
      </div>
    </div>
  );
}
