# 0224 — Las pantallas se diseñan en tableros locales con gentle-design

- **Fecha:** 2026-12-22
- **Estado:** aceptada (extiende [0207](0207-diseno-local-con-gentle-design.md) a todas las historias)
- **Decidido por:** Ronald Cadiz
- **Referencias:** `odd/tasks/publicar-demo-mvp.md` (T4); [0023](0023-diseno-en-claude-design-antes-del-codigo.md); [0037](0037-claude-design-dentro-de-claude.md)

## Contexto

El ADR 0207 aprobó los tableros locales solo para la vista previa de la factura y pedía una decisión nueva para usarlos en otras historias. El aviso de demo del login necesita diseño antes del código (ADR 0023), y desde la terminal no se puede editar el canvas de claude.ai.

## Opciones consideradas

1. **Tableros locales, también en las próximas historias** — a favor: se diseñan y revisan en la misma sesión y quedan en el repo / en contra: hay que mantener a mano los colores alineados con los tokens
2. **Tableros locales, solo para esta historia** — a favor: decide caso por caso / en contra: la misma pregunta en cada historia
3. **Canvas de claude.ai** — a favor: todas las pantallas en un solo lienzo / en contra: Ronald copia el brief y trae el resultado a mano

## Decisión

Opción 1. Los tableros viven en `design/<nombre>/` y usan los valores de los tokens de `apps/web/layers/base/app/assets/css/main.css`.

## Por qué

Ronald eligió la opción recomendada por Claude y no añadió un motivo propio. El motivo propuesto por Claude: se diseña y se revisa en la misma sesión, y los tableros quedan versionados junto al código.

## Consecuencias

- Sigue vigente que Ronald aprueba cada pantalla antes de programarla (ADR 0023).
- El sistema de diseño sigue en el artifact de claude.ai (ADR 0037). Las pantallas diseñadas antes siguen en ese canvas.
