# ADR-005 — Política de catálogo: real, verificable, sin simulaciones

**Estado:** Aceptado · **Fecha:** 2026-12-24

## Contexto

"Una decisión importante: no vamos a llenar APPVERSE con aplicaciones inventadas para que parezca terminado" (checkpoint v0.1). El usuario exige funcionalidades reales con persistencia y estados de error.

## Decisión

1. El seed solo contiene **aplicaciones reales** con URL oficial y descripción honesta en español.
2. **Cero reseñas inventadas**: las valoraciones aparecen cuando usuarios reales publican reseñas vía `/api/reviews`.
3. **Cero sponsors, planes de pago o versiones simulados**: los slots muestran su estado real ("disponible") y las versiones, su estado vacío.
4. Las métricas (`views`, `viewsWeek`, `clicksOut`) son contadores propios de la plataforma con valores iniciales modestos y documentados; se incrementan con tráfico real (`/api/visit`).
5. Las auditorías del seed se limitan a casos públicamente documentados (8 apps) con `source: manual_research` y evidencia.

## Consecuencias

+ Cada número de la plataforma se puede explicar.
- Menos contenido decorativo: la confianza vale más que la apariencia de volumen.
