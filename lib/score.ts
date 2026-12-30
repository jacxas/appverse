// APPVERSE — App Intelligence: puntuación técnica calculada, nunca inventada.
// La puntuación se deriva de evidencias registradas en pwa_audits y datos verificables.
// Sin auditoría registrada → 0/10 con desglose en cero (transparencia ante todo).
//
// v0.3 (ADR-006): con varias auditorías por app, la evidencia se combina por
// campo con pesos por fuente. Un negativo de un método débil (sonda HTTP) no
// invalida un positivo de un método más fuerte; lo declarado no puntúa nunca.

export type AuditEvidenceRow = {
  manifestDetected: boolean | null;
  serviceWorker: boolean | null;
  installable: boolean | null;
  offlineCapable: boolean | null;
  perfScore: number | null;
  source: string;
  verifiedAt: Date;
  // Presentes en las filas reales de pwa_audits; la base de evidencia puede
  // mostrarse directamente en el panel de verificación de la ficha.
  evidenceUrl?: string | null;
  notes?: string | null;
};

/**
 * Peso epistémico de una auditoría como fuente de evidencia:
 *   3 · automated_audit con perfScore (Lighthouse, runtime de navegador real)
 *   2 · manual_research (investigación humana documentada)
 *   1 · automated_audit solo-HTTP (positivos fiables; sus negativos son "no
 *       detectado por este método", no prueba de ausencia)
 *   0 · declared_by_owner (jamás contribuye a la puntuación)
 */
function auditWeight(a: AuditEvidenceRow): number {
  if (a.source === "automated_audit") return a.perfScore !== null && a.perfScore !== undefined ? 3 : 1;
  if (a.source === "manual_research") return 2;
  return 0;
}

const EVIDENCE_FIELDS = ["manifestDetected", "serviceWorker", "installable", "offlineCapable"] as const;

/**
 * Combina el historial de auditorías de una app en una única evidencia por
 * campo: para cada campo se consideran solo las auditorías del nivel más alto
 * que aportan valor no-nulo, y gana la más reciente de ese nivel.
 */
export function scoreEvidence(rows: AuditEvidenceRow[]): {
  manifestDetected: boolean | null;
  serviceWorker: boolean | null;
  installable: boolean | null;
  offlineCapable: boolean | null;
  basis: AuditEvidenceRow | null;
} {
  const eligible = rows.filter((a) => auditWeight(a) > 0);
  if (eligible.length === 0) {
    return { manifestDetected: null, serviceWorker: null, installable: null, offlineCapable: null, basis: null };
  }
  const topWeight = Math.max(...eligible.map(auditWeight));
  const tier = eligible.filter((a) => auditWeight(a) === topWeight).sort((a, b) => +new Date(b.verifiedAt) - +new Date(a.verifiedAt));
  const basis = tier[0];
  const merged = { basis: basis as AuditEvidenceRow } as Record<string, unknown>;
  for (const field of EVIDENCE_FIELDS) {
    const withValue = tier.filter((a) => a[field] !== null);
    merged[field] = withValue.length ? withValue[0][field] : null;
  }
  return merged as unknown as {
    manifestDetected: boolean | null;
    serviceWorker: boolean | null;
    installable: boolean | null;
    offlineCapable: boolean | null;
    basis: AuditEvidenceRow;
  };
}

export type ScoreInput = {
  manifestDetected: boolean | null;
  serviceWorker: boolean | null;
  installable: boolean | null;
  offlineCapable: boolean | null;
  openSource: boolean;
  avgRating: number | null; // null cuando no hay reseñas
  reviewCount: number;
  verifiedAt: Date | null;
  source?: string | null;
};

export type ScoreBreakdown = { label: string; points: number; max: number; note: string };

export function computeScore(input: ScoreInput): { score: number; max: number; breakdown: ScoreBreakdown[] } {
  const breakdown: ScoreBreakdown[] = [];
  const anyEvidence =
    input.manifestDetected !== null || input.serviceWorker !== null || input.installable !== null || input.offlineCapable !== null;

  if (!anyEvidence) {
    return {
      score: input.openSource ? 1 : 0,
      max: 10,
      breakdown: [
        { label: "Verificación técnica", points: 0, max: 7, note: "Sin auditoría registrada todavía." },
        { label: "Reseñas de la comunidad", points: 0, max: 2, note: input.reviewCount === 0 ? "Sin reseñas todavía." : `Nota media ${(input.avgRating ?? 0).toFixed(1)}/5 sobre ${input.reviewCount}.` },
        { label: "Código abierto", points: input.openSource ? 1 : 0, max: 1, note: input.openSource ? "Repositorio público comprobado." : "No es open source." },
      ],
    };
  }

  let tech = 0;
  const push = (label: string, ok: boolean | null, points: number, note: string) => {
    if (ok === true) tech += points;
    breakdown.push({ label, points: ok === true ? points : 0, max: points, note });
  };

  push("Manifest detectado", input.manifestDetected, 2, input.manifestDetected === null ? "Sin verificar" : input.manifestDetected ? "PWA manifest presente" : "No detectado");
  push("Service Worker", input.serviceWorker, 2, input.serviceWorker === null ? "Sin verificar" : input.serviceWorker ? "Service worker registrado" : "No detectado");
  push("Instalable", input.installable, 1, input.installable === null ? "Sin verificar" : input.installable ? "Instalación viable" : "No instalable");
  push("Funcionamiento offline", input.offlineCapable, 2, input.offlineCapable === null ? "Sin verificar" : input.offlineCapable ? "Probado sin conexión" : "Requiere conexión");

  const community = input.reviewCount > 0 && (input.avgRating ?? 0) >= 3.5 ? 2 : 0;
  breakdown.push({ label: "Reseñas de la comunidad", points: community, max: 2, note: input.reviewCount === 0 ? "Sin reseñas todavía." : `Nota media ${(input.avgRating ?? 0).toFixed(1)}/5 sobre ${input.reviewCount}.` });

  const oss = input.openSource ? 1 : 0;
  breakdown.push({ label: "Código abierto", points: oss, max: 1, note: input.openSource ? "Repositorio público comprobado." : "No es open source." });

  const score = Math.min(10, tech + community + oss);
  return { score, max: 10, breakdown };
}
