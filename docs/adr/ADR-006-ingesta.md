# ADR-006 — Ingesta externa y evidencia ponderada por fuente

**Estado:** Aceptado · **Fecha:** 2026-12-24 (v0.3)

## Contexto

El catálogo v0.2 era estático: los metadatos no cambiaban y las auditorías no se re-ejecutaban. La fase v0.3 (ingestión) exige conectar fuentes externas reales sin traicionar los principios: procedencia en cada registro, `null` = "sin verificar", nada simulado.

## Decisión

1. **Motor único de ingesta** (`lib/ingest-core.mjs`, JavaScript ESM a propósito): lo consumen la API de administración (`/api/admin/ingest`), la consola admin y el runner programado (`scripts/ingest.mjs`, GitHub Actions). Una sola implementación, cero divergencia.
2. **Sincronización GitHub (github_sync):** para cada app con `repoUrl` se consultan metadatos *objetivos* de la API pública — stars, forks, licencia SPDX, topics, `pushed_at`. Se escriben solo en los campos nuevos de `App` (`repo*`, `dataSyncedAt`, `dataSyncSource: "github_api"`), nunca en campos editoriales. Cuota respetada: si `x-ratelimit-remaining` llega a 0 o hay 403 de cuota, la ejecución se detiene marcando el resto como omitido (con `GITHUB_TOKEN` la cuota sube a 5000/h).
3. **Auditoría HTTP automatizada (http_audit):** acceso real al sitio con UA identificable (`APPVERSE-AuditBot/0.3`), detección de manifest (`<link rel=manifest>` + parseo JSON + rutas habituales), service worker (registro en HTML + sonda HTTP de rutas comunes incluida la ruta extraída del `register()`). `offlineCapable` e `installable` quedan en `null`: exigen runtime de navegador y no se simulan. Cada resultado es una fila `PwaAudit(source: "automated_audit")` nueva — historial append-only, nunca se sobrescribe.
4. **Sitios que bloquean bots (403/406/429/503):** se registran como *omitidos* ("el auditor fue bloqueado; no implica caída"), con campos técnicos `null`. Un negativo de sonda HTTP significa "no detectado por este método", no prueba de ausencia. Esas fichas requieren Lighthouse con navegador real (pipeline CI, v0.4+).
5. **Evidencia ponderada por fuente (enmienda a ADR-004 punto 3):** con varias auditorías por app, el score combina campo a campo con pesos: `automated_audit` con `perfScore` (Lighthouse) = 3, `manual_research` = 2, `automated_audit` solo-HTTP = 1, `declared_by_owner` = 0 (jamás puntúa). Dentro del nivel máximo, gana la auditoría más reciente. Así un negativo del método débil no invalida un positivo del método fuerte, y una pasada sin evidencia (sitio inaccesible) no borra evidencia previa. Implementación única en `scoreEvidence()` (`lib/score.ts`), usada por catálogo y ficha.
6. **Trazabilidad de ejecuciones:** cada corrida crea un registro `IngestionRun` (kind, trigger, estado, contadores ok/failed/skipped, detalle JSON ítem a ítem). La consola admin muestra progreso en vivo y el runner de CI escribe en la misma tabla.

## Consecuencias

+ El catálogo se actualiza solo, con procedencia y fecha visibles en la ficha ("Métricas de repositorio vía GitHub API · sincronizadas el …").
+ La verificación deja de depender de investigación manual única: hay pipeline reproducible y auditable.
+ Los sitios con WAF quedan temporalmente sin evidencia automatizada — coste deliberado de la honestidad; se cubre con Lighthouse CI real.
- El módulo usa red real: la primera auditoría completa tarda (400 ms por sitio + timeouts) y consume cuota de GitHub.
- Cuando Lighthouse con navegador entre en CI, el peso 3 se activa automáticamente (auditorías con `perfScore`), sin cambios de modelo.
