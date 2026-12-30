# APPVERSE — Especificación Maestra Ejecutable (v0.3)

> The Universe of Web Apps. Directorio global de nueva generación: descubrimiento inteligente, datos técnicos verificados, Creator Studio y base para monetización.
>
> Este documento es la fuente única de verdad del producto. Las decisiones arquitectónicas se registran como ADR en `docs/adr/` y no se modifican silenciosamente.

---

## 1. Configuración aprobada del producto

| Decisión | Valor | Estado |
|---|---|---|
| Nombre | **APPVERSE** | Aprobado |
| Alcance | **Global**: PWAs + Web Apps + IA + SaaS + Open Source + Dev Tools + Browser Apps + No-Code + Productivity + Games | Aprobado |
| Dirección visual | **Dark Premium** (grafito `#06060c`, acentos violeta `#8b5cf6`, azul eléctrico `#4f7cff`, cian `#22d3ee`) | Implementado v0.2 |
| Nivel de construcción | **Full PRO** (backend real, persistencia, estados de error) | En curso |

Principios innegociables:

1. **Catálogo real y verificable.** Cero aplicaciones inventadas. Cero reseñas, sponsors o versiones simuladas. Si un dato no existe, la UI lo muestra como pendiente.
2. **Contratos primero.** Todas las lecturas del catálogo pasan por una capa única (`lib/apps.ts`) para poder cambiar el motor de búsqueda sin tocar la UI (ADR-003).
3. **La verdad tiene cuatro estados.** Verificado positivo, verificado negativo, sin verificar, declarado. La UI los distingue siempre (ADR-004).
4. **Procedencia y fecha** en cada registro del catálogo.

---

## 2. Arquitectura implementada (v0.3)

### 2.1 Stack de ejecución

- **Next.js 16 + React 19 + TypeScript 5** (App Router, RSC).
- **Tailwind CSS 4** con design system propio en `app/globals.css` (tokens @theme, glass, botones, animaciones).
- **Prisma + SQLite** hoy, **PostgreSQL-ready** mañana (ADR-002).
- **Autenticación propia sin dependencias**: scrypt para contraseñas, tokens HMAC-SHA256 firmados en cookies httpOnly (`lib/auth.ts`).
- **Sandbox de ejecución**: puerto 3000, servidor con hot reload.

### 2.2 Entidades (Prisma, `prisma/schema.prisma`)

Las 12 entidades de la arquitectura propuesta, operativas desde v0.2, más la entidad de pipeline de v0.3:

`Developer`, `Category`, `App`, `AppVersion`, `PwaAudit`, `AppMetric`, `Review`, `Collection` + `CollectionItem`, `Favorite`, `Submission`, `Sponsorship`, `Subscription`, **`IngestionRun`** (v0.3: trazabilidad de cada ejecución de ingesta/auditoría). `App` incorpora además campos de sincronización con procedencia (`repoStars`, `repoForks`, `repoIssues`, `repoLicense`, `repoTopics`, `repoPushedAt`, `dataSyncedAt`, `dataSyncSource`).

### 2.3 Módulos y estado real

| Módulo | Estado v0.2 | Detalle |
|---|---|---|
| Homepage Dark Premium | **Implementado** | Hero con buscador central, chips de intención, categorías, destacadas, bento de producto, tendencias, colecciones, CTA |
| Catálogo `/apps` | **Implementado** | Búsqueda textual, filtros combinables (categoría, precios, OSS, orden), paginación, estados vacíos con sugerencias |
| AI Discovery Engine v1 | **Implementado** | Parser de intención ES/EN sobre 22 necesidades (`lib/search.ts`), búsqueda de alternativas ("alternativas a X"), etiqueta visible de interpretación |
| Fichas `/apps/[slug]` | **Implementado** | Panel de verificación con estados, puntuación técnica con desglose, métricas reales (visitas, aperturas, semana), reseñas, similares, tags, versiones |
| App Intelligence · Comparador | **Implementado** | `/compare?a=&b=` con 12 criterios de evidencia |
| Colecciones | **Implementado** | 6 colecciones editoriales con notas de curación |
| Rankings | **Implementado** | Tendencias semanales, emergentes, líderes por score técnico |
| Favoritos | **Implementado** | Identificador anónimo por cookie, toggle real, página `/favorites` |
| Publicación `/submit` | **Implementado** | Validación completa, detección de duplicados (catálogo y cola), asociación a sesión |
| Creator Studio `/studio` | **Implementado** | Registro/login real, dashboard con métricas, edición de fichas propias, estado de envíos |
| Admin `/admin` | **Implementado** | Cola de revisión, aprobar (publica la app con slug único y métricas) / rechazar con notas, estadísticas del catálogo |
| Metodología `/verification` | **Implementado** | Pipeline de 8 etapas y los 4 estados de la verdad |
| API pública | **Implementado v1** | `GET /api/apps` con metadatos de interpretación y datos de verificación |
| SEO | **Implementado** | Metadata por página, sitemap dinámico, OG, manifest PWA propia |
| Pipeline automatizado | **Implementado v0.3** | Motor único real (`lib/ingest-core.mjs`): consola admin, runner CLI y GitHub Actions programado (activación al configurar secretos de producción) |
| Ingesta GitHub | **Implementado v0.3** | Metadatos objetivos de repos públicos (stars, forks, licencia, topics, actividad) con procedencia `github_api` + fecha; cuota respetada (60/h sin token) |
| Auditoría HTTP automatizada | **Implementado v0.3** | Manifest y service worker verificados por red con UA identificable; sitios con WAF → omitidos sin evidencia; historial append-only en `PwaAudit` |
| Feed RSS de novedades | **Implementado v0.3.3** | `/feed.xml` (RSS 2.0, últimos 30 registros publicados) con autodescubrimiento HTML y enlace en el pie; cada ítem enlaza a la ficha citable |
| Monetización activa | **Modelado** | `Sponsorship` y `Subscription` operativos; slots muestran estado "disponible" |
| Embeddings semánticos | **Pendiente (fase 6)** | La capa `parseQuery` está encapsulada para sustitución |

### 2.4 Catálogo semilla (verificable)

62 aplicaciones reales en 10 categorías (las 61 editoriales originales más Google Fonts,
incorporada por el pipeline real en v0.3.1). Auditaron con `source: manual_research` los casos
públicamente documentados (Excalidraw, Squoosh, SVGOMG, Snapdrop, Lichess, 2048, Jitsi Meet,
VS Code for the Web); desde v0.3.2 la primera pasada de `http_audit` aportó evidencia
automatizada fechada al catálogo (41 con análisis, 15 bloqueados por anti-bot sin evidencia y
6 fallidos — ADR-006). Las fichas sin evidencia se muestran **sin verificar**, por diseño.

Métricas iniciales: contadores propios de la plataforma con valores modestos documentados; crecen con tráfico real.

### 2.5 Puntuación técnica (App Intelligence)

`computeScore()` (`lib/score.ts`) calcula 0–10 desde evidencia: manifest (2), service worker (2), instalable (1), offline (2), reseñas ≥3.5/5 (2), open source (1). Sin auditoría → 0/10 con desglose en cero.

Desde v0.3 (ADR-006) la evidencia se combina entre auditorías con `scoreEvidence()`, campo a campo y por peso de fuente: Lighthouse con navegador (3) > investigación manual (2) > sonda HTTP (1) > declarado (0, nunca puntúa). Un negativo del método débil no invalida un positivo del método fuerte; una pasada sin evidencia no borra evidencia previa.

---

## 3. Contratos de API (v0.2)

| Endpoint | Método | Descripción |
|---|---|---|
| `/api/apps` | GET | Búsqueda pública. Params: `q, category, pricing, oss, sort, page, limit`. Devuelve `meta.interpretation` (`alternatives|intent|text`) y apps con bloque `verification` |
| `/feed.xml` | GET | Feed RSS 2.0 de novedades (últimos 30 publicados). Ítems con enlace a la ficha citable, categoría y línea de verificación fechada |
| `/api/favorites` | GET/POST | Toggle y listado de favoritos por identificador anónimo |
| `/api/reviews` | POST | Reseña con validación (nombre, 1–5, ≥20 caracteres) |
| `/api/submissions` | POST | Envío a revisión con anti-duplicado |
| `/api/submissions/[id]` | PATCH | Aprobar/rechazar (solo admin) |
| `/api/apps/[id]` | PATCH | Editar ficha propia (solo propietario) |
| `/api/visit` | POST | Registra vista o click-out por slug |
| `/api/auth/register|login|logout` | POST | Sesión de desarrollador |
| `/api/auth/admin` | GET/POST/DELETE | Sesión de administración |
| `/api/admin/ingest` | GET/POST | Pipeline de ingesta (solo admin): historial de ejecuciones y arranque en segundo plano de `github_sync` / `http_audit` con polling por `?id=` |

Variables de entorno: `ADMIN_PASSWORD` (por defecto sandbox: `appverse-admin` — cambiar en producción), `APPVERSE_SECRET` (firma HMAC — cambiar en producción), `GITHUB_TOKEN` (opcional en ingesta: sube la cuota de GitHub de 60 a 5000 req/h).

---

## 4. Plan de desarrollo

1. ~~**v0.2 — fundación**: catálogo operativo + flujos reales de publicación/verificación.~~ ✔
2. ~~**v0.3 — Ingestión**: sincronización GitHub real con procedencia + auditoría HTTP automatizada con historial y evidencia ponderada (ADR-006). Lighthouse con navegador real queda para CI en v0.4.~~ ✔
3. **v0.4 — Escalado de datos**: migración a PostgreSQL (ADR-002), Meilisearch como motor de búsqueda tras `lib/apps.ts` (ADR-003), Lighthouse CI con navegador real para los sitios con WAF y `perfScore`.
4. **v0.5 — IA semántica**: embeddings de descripciones/tags para reemplazar el matcher de reglas manteniendo el contrato `parseQuery`.
5. **v0.6 — Monetización activa**: planes de suscripción, slots patrocinados con servidor de impresiones, revisión acelerada.
6. **v0.7 — PWA total**: service worker propio, instalación de APPVERSE, notificaciones de verificación.

Regla de calidad por fase: nada se publica como "hecho" si es simulación. Cada módulo debe tener datos reales, persistencia, estados de error y funcionalidad comprobable.

---

## 5. Decisiones registradas (ADRs)

- **ADR-001** — Stack de ejecución: Next.js 16 en el entorno de construcción actual; compatibilidad de contratos con la línea Base44/TanStack Start.
- **ADR-002** — Datos: Prisma + SQLite hoy, PostgreSQL en producción; sin características exclusivas de SQLite.
- **ADR-003** — Capa de contratos: toda lectura pasa por `lib/apps.ts`; Meilisearch se introduce sin tocar UI.
- **ADR-004** — Verificación: cuatro estados de la verdad; score calculado, nunca declarado.
- **ADR-005** — Política de catálogo: solo apps reales; sin reseñas ni métricas inventadas; contadores propios documentados.
- **ADR-006** — Ingesta externa y evidencia ponderada por fuente: motor único, procedencia `github_api`, sitios con WAF sin evidencia, pesos Lighthouse(3) > manual(2) > HTTP(1) > declarado(0).
