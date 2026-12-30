# APPVERSE — The Universe of Web Apps

Directorio **global** de aplicaciones web con verificación técnica y procedencia declarada. Descubrimiento inteligente (ES/EN), fichas citables con URL propia, puntuación técnica basada en evidencia, Creator Studio, panel de administración y API pública.

> Fuente única de verdad del producto: [`docs/APPVERSE_MASTER_SPEC.md`](docs/APPVERSE_MASTER_SPEC.md). Las decisiones de arquitectura se registran como ADR en [`docs/adr/`](docs/adr/).

## Principios no negociables

1. **Catálogo real y verificable** — cero apps, reseñas o métricas inventadas; si un dato no existe, la UI lo muestra como pendiente.
2. **Contratos primero** — todas las lecturas del catálogo pasan por `lib/apps.ts` (el motor de búsqueda se puede sustituir sin tocar la UI).
3. **La verdad tiene cuatro estados** — verificado positivo, verificado negativo, sin verificar, declarado. La UI los distingue siempre.
4. **Procedencia y fecha** en cada registro sincronizado (p. ej. `github_api` + `dataSyncedAt`).

## Stack

| Capa | Tecnología |
| --- | --- |
| Framework | Next.js 16 + React 19 + TypeScript 5 (App Router, RSC) |
| UI | Tailwind CSS 4 · design system Dark Premium en `app/globals.css` |
| Datos | Prisma + SQLite (desarrollo) · PostgreSQL-ready (ADR-002) |
| Auth | Propia, sin dependencias: scrypt + cookies HMAC httpOnly (`lib/auth.ts`) |
| Verificación | PWA audits con historial append-only y evidencia ponderada por fuente (ADR-006) |
| Pipeline | Motor único `lib/ingest-core.mjs`: consola admin, CLI (`scripts/ingest.mjs`) y GitHub Actions programado |

## Estado (v0.3.3)

- Catálogo semilla: **62 aplicaciones reales** en 10 categorías
- Primera pasada de `http_audit` automatizada (evidencia fechada por ficha)
- Feed RSS `/feed.xml`, sitemap dinámico `/sitemap.xml`, robots `/robots.txt`, manifest PWA propia
- API pública `GET /api/apps` con metadatos de interpretación y bloque `verification`
- Comparador `/compare`, rankings, colecciones editoriales, favoritos anónimos, envíos + moderación en `/admin`, Creator Studio `/studio`

## Puesta en marcha

```bash
npm install
cp .env.example .env          # ajusta DATABASE_URL y secretos
npm run db:push               # crea el esquema
npm run db:seed               # siembra el catálogo editorial (62 apps reales)
npm run dev                   # http://localhost:3000
```

Producción: ver [`docs/DEPLOY.md`](docs/DEPLOY.md) (PostgreSQL, variables, hosting, empaquetado standalone, SEO y pipeline programado).

```bash
npm run build && npm start    # build de producción
npm run ingest -- --kind=http_audit   # pipeline de auditoría (CLI)
```

## Estructura

```
app/                # App Router: páginas, API routes, sitemap, robots, feed, manifest
components/         # UI reutilizable (server/client components)
lib/                # contratos: apps.ts (datos), auth.ts, score.ts, search.ts, ingest-core.mjs
prisma/             # schema.prisma + seed.mjs (catálogo editorial real)
scripts/            # ingest.mjs (CLI del pipeline), package-stage.sh (empaquetado)
docs/               # especificación maestra, guía de despliegue y ADR-001..006
```

## Licencia

Propietario (jacxas). Los datos del catálogo citan siempre su fuente original.
