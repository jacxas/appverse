# ADR-001 — Stack de ejecución: Next.js 16 en el entorno de construcción actual

**Estado:** Aceptado · **Fecha:** 2026-12-24

## Contexto

El checkpoint v0.1 de APPVERSE se creó sobre Base44 (TanStack Start, React, TypeScript) con la decisión de no mezclar routers. La construcción de v0.2 ocurre en un entorno de ejecución propio (sandbox con preview en puerto 3000) que exige un servidor Node controlable.

## Decisión

Se implementa v0.2 sobre **Next.js 16 (App Router) + React 19 + TypeScript 5**, con:

- Rutas y contratos equivalentes a la especificación maestra (`/apps`, `/apps/[slug]`, API en `/api/*`).
- La especificación (entidades, módulos, fases) es la fuente de verdad; el runtime es intercambiable.
- Sin dependencias de router externos: un solo sistema de rutas.

## Consecuencias

+ Desarrollo y build verificables localmente (`next build` pasa).
+ El modelo de datos y las capas de servicio son portables a TanStack Start/Postgres sin reescritura.
- Se mantiene una referencia (no un fork) del proyecto Base44; los commits de ambos se citan en la spec.
