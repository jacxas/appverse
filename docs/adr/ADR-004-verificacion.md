# ADR-004 — Verificación: cuatro estados de la verdad y score calculado

**Estado:** Aceptado · **Fecha:** 2026-12-24

## Contexto

El diferencial de producto es la confianza. Marcar como "verificado" lo que solo declara el propietario destruye el diferencial.

## Decisión

1. `PwaAudit` admite `null` en cada campo técnico: `null` significa "sin verificar", nunca falso.
2. Toda auditoría registra `source` (`declared_by_owner | manual_research | automated_audit`), `evidenceUrl` y `verifiedAt`. La UI etiqueta la fuente; lo declarado nunca se presenta como verificado.
3. La puntuación técnica se calcula con `computeScore()` desde evidencia registrada. Sin auditoría → 0/10 con desglose visible.
4. El pipeline automatizado (GitHub Actions, fase 4) persiste resultados como `automated_audit` con fecha; la re-verificación puede degradar estados.

## Consecuencias

+ La UI puede distinguir siempre: verificado positivo / verificado negativo / sin verificar / declarado.
+ Comparador y rankings usan la misma evidencia, no promedios ocultos.
- Menos badges verdes al inicio: es el coste deliberado de la honestidad.
