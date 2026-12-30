import type { Metadata } from "next";
import Link from "next/link";
import { Badge } from "@/components/badge";
import { db } from "@/lib/db";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Metodología de verificación",
  description: "Cómo APPVERSE verifica técnicamente cada aplicación: manifest, service worker, offline, rendimiento y evidencia.",
};

const STAGES = [
  { n: "01", title: "Manifest detectado", body: "Crawla la URL y verifica la presencia del Web App Manifest con campos mínimos (name, icons, start_url). Se distingue entre declarado y detectado." },
  { n: "02", title: "Instalación viable", body: "El manifest cumple los requisitos de instalabilidad del navegador (icons de tamaño suficiente, display standalone, servicio sobre HTTPS)." },
  { n: "03", title: "Service Worker", body: "Detección de registro de service worker y del framework de caché (Workbox u otros) usado para servir offline." },
  { n: "04", title: "Offline probado", body: "Se carga la app, se corta la red y se vuelve a intentar la navegación. Solo se marca 'offline probado' si la app responde funcionalmente." },
  { n: "05", title: "Rendimiento medido", body: "Lighthouse headless sobre la página principal: métricas de carga y accesibilidad, con fecha de medición y versión de herramienta." },
  { n: "06", title: "Código abierto comprobado", body: "El repositorio declarado se resuelve y se comprueba licencia y actividad. Un README no basta: buscamos la licencia real y el histórico público." },
  { n: "07", title: "Procedencia y fecha", body: "Cada auditoría guarda fuente (declaración del propietario, investigación manual o auditoría automatizada), evidencia enlazada y fecha de verificación." },
  { n: "08", title: "Re-verificación programada", body: "GitHub Actions re-audita el catálogo periódicamente. Si una app deja de pasar una prueba que antes pasaba, su puntuación decae y se documenta." },
];

export default async function VerificationPage() {
  const automated = await db.pwaAudit.findMany({
    where: { source: "automated_audit" },
    orderBy: { verifiedAt: "desc" },
    take: 8,
    include: { app: { select: { slug: true, name: true } } },
  });
  const automatedCount = await db.pwaAudit.count({ where: { source: "automated_audit" } });
  const fmt = new Intl.DateTimeFormat("es", { dateStyle: "medium" });

  return (
    <div className="pt-10">
      <div className="max-w-3xl">
        <Badge tone="cyan">APPVERSE · Trust Layer</Badge>
        <h1 className="mt-4 font-display text-2xl font-bold tracking-tight sm:text-3xl">Metodología de verificación</h1>
        <p className="mt-4 leading-relaxed text-muted">
          El diferencial de APPVERSE no es tener más tarjetas: es que cada dato técnico del catálogo tiene evidencia, fuente y fecha.
          Por principio, <strong className="text-text">nada se marca como verificado solo porque el propietario lo declare</strong>. Este documento
          describe el pipeline real que se ejecuta sobre cada ficha.
        </p>
      </div>

      <div className="mt-10 grid gap-4 sm:grid-cols-2">
        {STAGES.map((s) => (
          <article key={s.n} className="glass rounded-2xl p-6">
            <p className="font-mono text-sm text-violet">{s.n}</p>
            <h2 className="mt-2 font-display text-lg font-semibold">{s.title}</h2>
            <p className="mt-2 text-sm leading-relaxed text-muted">{s.body}</p>
          </article>
        ))}
      </div>

      <div className="glass mt-10 rounded-2xl p-6">
        <h2 className="font-display text-lg font-semibold">Los cuatro estados de la verdad</h2>
        <p className="mt-2 text-sm leading-relaxed text-muted">Cada campo técnico de una ficha está en uno de estos estados, y la UI los distingue siempre:</p>
        <ul className="mt-4 space-y-3 text-sm">
          <li className="flex gap-3"><span className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-success" /><span><strong>Verificado positivo</strong> — la prueba se ejecutó y pasó, con evidencia enlazada.</span></li>
          <li className="flex gap-3"><span className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-danger" /><span><strong>Verificado negativo</strong> — la prueba se ejecutó y no pasó. También es información útil.</span></li>
          <li className="flex gap-3"><span className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-faint" /><span><strong>Sin verificar</strong> — todavía no corrió el pipeline. Se muestra explícitamente como pendiente.</span></li>
          <li className="flex gap-3"><span className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-warn" /><span><strong>Declarado</strong> — afirmación del propietario marcada como tal, nunca presentada como verificación.</span></li>
        </ul>
      </div>

      <div className="mt-10 flex flex-wrap gap-3">
        <Link href="/apps" className="btn-primary px-5 py-2.5 text-sm">Explorar con esta lente</Link>
        <Link href="/submit" className="btn-ghost px-5 py-2.5 text-sm">Publicar mi aplicación</Link>
      </div>

      {automatedCount > 0 && (
        <section className="mt-12">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="font-display text-xl font-bold">Auditorías automatizadas recientes</h2>
            <span className="text-xs text-faint">{automatedCount} registros · source: automated_audit</span>
          </div>
          <p className="mt-2 max-w-3xl text-sm leading-relaxed text-muted">
            Resultados reales del pipeline HTTP: se comprueba accesibilidad, manifest y service worker por red con
            identificación transparente del auditor. Los sitios que bloquean clientes automatizados (WAF) quedan
            &laquo;sin evidencia&raquo; en esa pasada — no se inventan resultados, y esas fichas se auditarán con navegador
            real (Lighthouse CI). Cada registro se persiste con fecha y evidencia.
          </p>
          <ul className="glass mt-4 divide-y divide-line-soft rounded-2xl">
            {automated.map((a) => (
              <li key={a.id} className="flex flex-wrap items-center gap-x-3 gap-y-1 p-4 text-sm">
                <Link href={`/apps/${a.app.slug}`} className="font-medium hover:text-cyan">{a.app.name}</Link>
                <span className="flex items-center gap-1.5 text-xs">
                  <span className={a.manifestDetected ? "text-success" : a.manifestDetected === false ? "text-danger" : "text-faint"}>manifest {a.manifestDetected === null ? "?" : a.manifestDetected ? "✓" : "✗"}</span>
                  <span className="text-faint">·</span>
                  <span className={a.serviceWorker ? "text-success" : a.serviceWorker === false ? "text-danger" : "text-faint"}>SW {a.serviceWorker === null ? "?" : a.serviceWorker ? "✓" : "✗"}</span>
                </span>
                <span className="ml-auto text-xs text-faint">{fmt.format(a.verifiedAt)}</span>
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}
