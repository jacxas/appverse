# APPVERSE — Guía de despliegue a producción

Estado actual: la aplicación (Next.js 16 + React 19 + Prisma) está **completa en código y probada
en el sandbox con SQLite**. Para operar como fuente especializada pública hacen falta los pasos de
esta lista. Están ordenados por dependencia: cada paso habilita el siguiente.

## 1. Base de datos PostgreSQL (obligatorio)

SQLite es válido para desarrollo; para producción cámbialo en `prisma/schema.prisma`:

```prisma
datasource db {
  provider = "postgresql"
  url      = env("DATABASE_URL")
}
```

El modelo no cambia: ADR-002 garantiza que todos los tipos usados ya son compatibles con
PostgreSQL. Proveedores validados por el stack: Supabase (planeado), Neon, Railway.

```bash
npx prisma db push       # crea el esquema
npm run db:seed          # siembra catálogo editorial (62 apps reales)
```

## 2. Variables de entorno (obligatorio)

Copia `.env.example` y define en producción:

| Variable           | Requisito                                                                    |
| ------------------ | ---------------------------------------------------------------------------- |
| `DATABASE_URL`     | Cadena PostgreSQL del proveedor elegido                                       |
| `APPVERSE_SECRET`  | Secreto aleatorio de 64 hex (`openssl rand -hex 32`) — firma cookies de sesión |
| `ADMIN_PASSWORD`   | Contraseña de alta entropía para `/admin` (nada de valores por defecto)       |
| `SITE_URL`         | URL canónica pública (v0.3.2). La leen `sitemap.ts`, `robots.ts` y la citación de `/about`. Sin ella, el fallback es el despliegue actual de ZCode Sites |
| `GITHUB_TOKEN`     | Opcional; sube la cuota de ingesta de 60 a 5000 req/h                          |

## 3. Hosting (obligatorio)

Opciones compatibles con Next.js 16 server-side:

- **Vercel** (recomendado para el stack): `vercel --prod`, configura las variables del paso 2.
- **Node en VPS/Docker**: `npm ci && npm run build && npm start` tras `npx prisma generate`;
  proxy inverso con TLS (Caddy/Nginx) o Cloudflare delante.
- **ZCode Sites / empaquetado manual del build standalone**: ver el punto 3b.

La config de Cloudflare (planeada en la especificación) aporta CDN, WAF y HTTPS automático.

## 3a. Empaquetado reproducible del stage (ZCode Sites)

Desde v0.3.2 el empaquetado está automatizado y verifica el checklist de 3b:

```bash
npm run build && bash scripts/package-stage.sh
# → zcode-site check .zcode-site/stage && zcode-site deploy .zcode-site/stage
```

El script copia al paquete la base de datos REAL de desarrollo (la de `DATABASE_URL`, con el
catálogo y las auditorías fechadas), nunca un snapshot desactualizado, y nunca incluye
secretos (`.env*` se eliminan del stage). `start.sh` se gestiona a mano: contiene la
contraseña de producción y el script solo verifica que exista.

## 3b. Lección aprendida: empaquetado del build standalone (importante)

Al empaquetar `.next/standalone` en un paquete autocontenido, **desreferenciar TODOS los
symlinks** (`cp -rL`) y verificar el paquete final. Motivo: Turbopack externaliza paquetes
como `@prisma/client-<hash>` mediante symlinks que apuntan al mismo directorio real que
`node_modules/@prisma/client`. Un empaquetador que deduplique directorios por `realpath`
copia el contenido una vez (bajo el nombre con hash) y salta la otra ruta, con lo que el
paquete llega a producción SIN `node_modules/@prisma/client/runtime/library.js`. El servidor
arranca (`Ready in 0ms`) pero **cada render falla con 500**:
`Cannot find module '@prisma/client/runtime/library.js'`.

Checklist de empaquetado verificado para APPVERSE:

1. `cp -rL .next/standalone <stage>` + `cp -rL .next/static <stage>/.next/static` + `cp -rL public <stage>/public`.
2. Borrar `.env*` del stage (el runtime toma las variables de `start.sh`).
3. Verificar en el paquete final (tar) la presencia de:
   `node_modules/@prisma/client/runtime/library.js` y
   `node_modules/.prisma/client/libquery_engine-debian-openssl-3.0.x.so.node`.
4. Verificar la autosuficiencia REAL: ocultar el `node_modules` del proyecto, arrancar el
   servidor del stage y hacer GET / a una página con base de datos. El arranque sin render
   no detecta este fallo: el módulo de Prisma se evalúa en el primer render.

Lección adicional del `start.sh` (v0.3.3): el arranque debe respetar `PORT="${PORT:-3000}"`
(el health check y `zcode-site check` sondean otro puerto) y forzar `HOSTNAME="0.0.0.0"` SIN
usar el valor heredado: si el entorno exporta `HOSTNAME` con el hostname del contenedor,
Next.js liga a ese host y la sonda sobre `127.0.0.1` no alcanza el servidor ("nothing
answered GET /"). El binding correcto es incondicional: `0.0.0.0:3000`.

## 4. Dominio y SEO

- El código resuelve la base canónica con `SITE_URL` (lib/site-url.ts): sitemap dinámico,
  robots y el ejemplo de citación de `/about`. Con dominio propio basta exportar
  `SITE_URL=https://appverse.app` en el arranque; no hay que tocar código.
- `app/sitemap.ts` emite el sitemap dinámico completo (apps, categorías, colecciones, legal).
- `app/robots.ts` bloquea `/admin`, `/studio`, `/api/` y `/favorites`.
- `app/feed.xml` emite el feed RSS 2.0 de novedades (últimos 30 registros publicados) con
  autodescubrimiento en el HTML (`<link rel="alternate">`) y enlace en el pie: los
  agregadores y boletines pueden suscribir el catálogo como fuente.
- Alta en Google Search Console y Bing Webmaster Tools con el sitemap.

## 5. Pipeline de ingesta programada (recomendado)

`.github/workflows/pwa-audit.yml` está listo pero **dormido**: se activa en cuanto existan los
secretos `DATABASE_URL` y `GITHUB_TOKEN` en el repositorio. Al activarse ejecuta a diario
`github_sync` (metadatos de repositorios) y semanalmente `http_audit` (verificación HTTP completa)
con el mismo motor que la consola de administración.

Reintento dirigido (v0.3.2): `node scripts/ingest.mjs --kind=http_audit --slugs=a,b,c`
o `POST /api/admin/ingest { "kind": "http_audit", "slugs": ["..."] }` — re-audita solo esas
apps para recuperarse de fallos transitorios de red sin re-auditar todo el catálogo.

## 6. Verificación previa al lanzamiento

- [x] `npm run build` sin errores
- [x] `npm start` sirve `/` con HTTP 200 y el catálogo sembrado visible
- [x] Flujo completo probado: buscar → ficha → favorito → reseña → submit → aprobación en admin
- [x] `ADMIN_PASSWORD` y `APPVERSE_SECRET` distintos de los valores de desarrollo
- [x] Sitemap accesible en `/sitemap.xml` y robots en `/robots.txt` (canónicas = SITE_URL desde v0.3.2)
- [x] Páginas legales visibles: `/about`, `/verification`, `/privacy`, `/terms`
- [x] Feed RSS `/feed.xml` con XML válido, autodescubrimiento HTML y enlace en el pie (v0.3.3,
      verificado en producción); credenciales de producción regeneradas y login `/admin` probado

## 7. Tras el lanzamiento

- Registrar el uso como fuente: las páginas `/about` (cómo citar) y `/verification` (metodología)
  son la referencia para terceros que citen APPVERSE; la infraestructura citable la completan
  `/sitemap.xml`, `/robots.txt`, `/feed.xml` (RSS de novedades) y `/api/apps` (datos estructurados).
- [x] Primera pasada de `http_audit` ejecutada y publicada (v0.3.2): 62 apps auditadas —
  41 accesibles con análisis, 15 bloqueadas por anti-bot del sitio y 6 fallidas; evidencia
  fechada en cada ficha y las negativas sin evidencia no sustituyen auditorías previas (ADR-006).
- Alta en Google Search Console / Bing Webmaster Tools y envío del sitemap (pendiente del
  propietario: requiere cuentas de terceros).
- Roadmap v0.3+: motor de descubrimiento IA, accesos API con claves, métricas de estudio y
  monetización (patrocinios y planes), según la especificación maestra.
