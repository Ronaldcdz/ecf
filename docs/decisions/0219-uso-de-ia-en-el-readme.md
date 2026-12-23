# 0219 — El README tiene una sección breve sobre el uso de IA

- **Fecha:** 2026-12-22
- **Estado:** aceptada
- **Decidido por:** Ronald Cadiz
- **Referencias:** `odd/tasks/publicar-demo-mvp.md` (S9, Decisión 5); [0002](0002-rol-de-claude-code.md); tarea de Notion "T1 Register decisions as ADRs (0215–0223)"

## Contexto

La historia pide una sección de uso de IA en el README. El repo es público, y `CLAUDE.md` y el ADR 0002 ya explican cómo se reparte el trabajo. Había que decidir cuánto contar.

## Opciones consideradas

1. **Sección breve y directa** — a favor: quien visita el repo lo lee primero en palabras de Ronald / en contra: no explica el método completo
2. **Sección detallada del método** — a favor: explica también el flujo de decisiones, documentos ODD, tests y preguntas de comprobación / en contra: alarga el README
3. **Sin sección** — a favor: README más corto / en contra: no cumple el criterio, y el ADR 0002 sigue siendo público

## Decisión

Opción 1: Ronald toma las decisiones y Claude Code escribe el código, con enlace al ADR 0002.

## Por qué

Ronald eligió la opción recomendada por Claude y no añadió un motivo propio. El motivo propuesto por Claude: es mejor que quien entreviste a Ronald lo lea en el README que lo descubra en un ADR.

## Consecuencias

- La sección remite a los ADR y a los tests como evidencia.
