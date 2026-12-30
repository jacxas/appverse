// Declaraciones de tipos para lib/ingest-core.mjs (motor de ingesta v0.3).
// El motor es .mjs para compartirlo entre Next y el runner CLI sin compilación;
// este fichero da tipado estricto a los consumidores TypeScript.
import type { PrismaClient } from "@prisma/client";

export type IngestItemDetail = {
  slug: string;
  ok: boolean;
  skipped?: boolean;
  error?: string;
  data?: Record<string, unknown>;
};

export type IngestionRunRecord = {
  id: string;
  kind: string;
  trigger: string;
  status: string;
  total: number;
  okCount: number;
  failedCount: number;
  skippedCount: number;
  details: string | null;
  startedAt: Date;
  finishedAt: Date | null;
};

export type IngestResult = {
  run: IngestionRunRecord;
  details: IngestItemDetail[];
  fatalError?: string;
};

export type IngestOptions = {
  limit?: number;
  trigger?: string;
  /** Reutiliza un IngestionRun ya creado (ejecución en segundo plano desde la API). */
  runId?: string;
};

export type HttpAuditOptions = IngestOptions & {
  /** Reintento dirigido: audita solo esas apps publicadas (máx. recomendado 50). */
  slugs?: string[];
};

export declare function parseRepo(repoUrl: string | null | undefined): { owner: string; repo: string } | null;

export declare function runGitHubSync(db: PrismaClient, opts?: IngestOptions & { token?: string }): Promise<IngestResult>;

export declare function runHttpAudit(db: PrismaClient, opts?: HttpAuditOptions): Promise<IngestResult>;
