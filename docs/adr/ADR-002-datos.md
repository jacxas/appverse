# ADR-002 — Datos: Prisma + SQLite hoy, PostgreSQL en producción

**Estado:** Aceptado · **Fecha:** 2026-12-24

## Contexto

La especificación propone Supabase + PostgreSQL. El entorno de construcción v0.2 corre sin un Postgres disponible de forma persistente.

## Decisión

Prisma con proveedor `sqlite` en el sandbox. Reglas para que la migración sea trivial:

1. No usar features exclusivas de SQLite (no `Prisma.$queryRaw` específico, no JSON nativo: los tags van como string JSON serializado).
2. Enums modelados como `String` con valores documentados en el schema (SQLite no soporta enums de Prisma).
3. Al migrar: cambiar `provider` a `"postgresql"` + `prisma db push` + reseed. Ningún cambio de modelo esperado.

## Consecuencias

+ Desarrollo reproducible con un archivo.
+ El esquema replica 1:1 las 12 entidades de la spec.
- El `contains` de SQLite es case-sensitive para ASCII; al migrar a Postgres se gana `ILIKE`. Aceptable en v0.2 (la búsqueda prioriza nombres/tags exactos y la capa está encapsulada).
