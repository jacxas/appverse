import Link from "next/link";
import { Badge } from "@/components/badge";
import type { AuditEvidenceRow } from "@/lib/score";

// El panel muestra la base de evidencia combinada (ADR-006): puede ser una fila
// real de pwa_audits o la fila de mayor peso epistémico del historial.
type VerificationAudit = Pick<
  AuditEvidenceRow,
  "manifestDetected" | "serviceWorker" | "installable" | "offlineCapable" | "perfScore" | "source" | "verifiedAt"
> & { evidenceUrl?: string | null; notes?: string | null };

const SOURCE_LABELS: Record<string, { label: string; tone: "success" | "warn" | "cyan" }> = {
  automated_audit: { label: "Auditoría automatizada", tone: "cyan" },
  manual_research: { label: "Investigación manual APPVERSE", tone: "success" },
  declared_by_owner: { label: "Declarado por el propietario", tone: "warn" },
};

function StatusRow({ label, value, note }: { label: string; value: boolean | null; note?: string }) {
  const map = {
    true: { dot: "bg-success", text: "text-success", label: "Sí" },
    false: { dot: "bg-danger", text: "text-danger", label: "No" },
    null: { dot: "bg-faint", text: "text-faint", label: "Sin verificar" },
  } as const;
  const m = map[value === null ? "null" : String(value) as "true" | "false"];
  return (
    <li className="flex items-start justify-between gap-3 border-b border-line-soft py-2.5 last:border-0">
      <span className="text-sm text-muted">
        {label}
        {note && <span className="mt-0.5 block text-xs text-faint">{note}</span>}
      </span>
      <span className={`inline-flex shrink-0 items-center gap-2 text-sm font-medium ${m.text}`}>
        <span className={`h-2 w-2 rounded-full ${m.dot}`} />
        {m.label}
      </span>
    </li>
  );
}

export function VerificationPanel({ audit }: { audit: VerificationAudit | null }) {
  if (!audit) {
    return (
      <div className="glass rounded-2xl p-6">
        <div className="flex items-center justify-between gap-3">
          <h2 className="font-display text-lg font-semibold">Verificación técnica</h2>
          <Badge tone="warn">Pendiente</Badge>
        </div>
        <p className="mt-3 text-sm leading-relaxed text-muted">
          APPVERSE todavía no registró evidencia técnica para esta aplicación. Por principio, no se marca como verificada
          nada que solo el propietario declare. La auditoría se ejecutará con el pipeline automatizado.
        </p>
        <Link href="/verification" className="mt-4 inline-block text-sm text-cyan hover:underline">
          Cómo funciona la verificación →
        </Link>
      </div>
    );
  }

  const source = SOURCE_LABELS[audit.source] ?? SOURCE_LABELS.declared_by_owner;
  const date = new Intl.DateTimeFormat("es", { dateStyle: "long" }).format(audit.verifiedAt);

  return (
    <div className="glass rounded-2xl p-6">
      <div className="flex items-center justify-between gap-3">
        <h2 className="font-display text-lg font-semibold">Verificación técnica</h2>
        <Badge tone={source.tone}>{source.label}</Badge>
      </div>
      <p className="mt-1 text-xs text-faint">Última verificación: {date}</p>
      <ul className="mt-4">
        <StatusRow label="Manifest detectado" value={audit.manifestDetected} />
        <StatusRow label="Service Worker" value={audit.serviceWorker} />
        <StatusRow label="Instalación técnicamente viable" value={audit.installable} />
        <StatusRow label="Funcionamiento offline probado" value={audit.offlineCapable} note={audit.perfScore !== null ? `Rendimiento medido: ${audit.perfScore}/100` : undefined} />
      </ul>
      {audit.notes && <p className="mt-3 rounded-xl border border-line-soft bg-panel-2/50 p-3 text-xs leading-relaxed text-muted">{audit.notes}</p>}
      <div className="mt-4 flex items-center justify-between gap-3">
        {audit.evidenceUrl ? (
          <a href={audit.evidenceUrl} target="_blank" rel="noopener noreferrer" className="text-sm text-cyan hover:underline">
            Ver evidencia →
          </a>
        ) : <span />}
        <Link href="/verification" className="text-xs text-faint hover:text-text">Metodología</Link>
      </div>
    </div>
  );
}
