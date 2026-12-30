# ADR-003 — Capa de contratos del catálogo (`lib/apps.ts`)

**Estado:** Aceptado · **Fecha:** 2026-12-24

## Contexto

El roadmap introduce Meilisearch (fase 3/4) y embeddings (fase 6). Ninguna página debe acoplarse al motor de búsqueda actual.

## Decisión

Toda lectura del catálogo pasa por `lib/apps.ts`:

- `getCatalog(params)` — filtro combinable + parseo de intención + paginación. Devuelve `AppCardData[]` decorado (audit, rating, score).
- `parseQuery(raw)` (`lib/search.ts`) — contrato de interpretación: `mode: text|intent|alternatives`. La implementación v0.2 es determinista (22 necesidades ES/EN); la v0.5 la reemplaza por embeddings sin cambiar la firma.
- `decorateApps` centraliza ratings, auditoría más reciente y score técnico.

## Consecuencias

+ Cambiar el motor de búsqueda no toca UI ni API.
+ La API pública ya expone `meta.interpretation`, preparando el terreno para el modo semántico.
- Paginación en memoria para intents/texto (take 400) — suficiente para v0.2; Meilisearch la reemplaza por paginación nativa.
