# 0221 — Un solo GIF: de crear la factura a "Aceptado"

- **Fecha:** 2026-12-22
- **Estado:** aceptada
- **Decidido por:** Ronald Cadiz
- **Referencias:** `odd/tasks/publicar-demo-mvp.md` (S10, Decisión 7); [0185](0185-mock-siempre-resuelve-a-aceptado.md); tarea de Notion "T1 Register decisions as ADRs (0215–0223)"

## Contexto

La historia pide un GIF en el README. Había que decidir qué muestra y cómo se graba.

## Opciones consideradas

1. **Un recorrido completo en escritorio** — a favor: cuenta lo que hace el sistema de principio a fin / en contra: no enseña la versión móvil
2. **Dos GIF, escritorio y móvil** — a favor: enseña también el listado en un teléfono / en contra: el README pesa más
3. **Un GIF corto y capturas fijas** — a favor: más ligero / en contra: el recorrido queda partido

## Decisión

Opción 1: un GIF de 20 a 25 segundos con la cuenta demo, una factura 31, la vista previa, la emisión y el estado "Aceptado". Lo graba un script de Playwright.

## Por qué

Ronald eligió la opción recomendada por Claude y no añadió un motivo propio. El motivo propuesto por Claude: muestra el sistema de principio a fin, y el script permite repetirlo cuando cambie la interfaz.

## Consecuencias

- Las esperas se recortan para que el archivo no pese demasiado.
- Si cambia una de esas pantallas, hay que volver a grabarlo.
