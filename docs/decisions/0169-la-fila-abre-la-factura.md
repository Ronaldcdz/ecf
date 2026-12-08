# 0169 — Toda la fila abre la factura, y no hay acción de editar

- **Fecha:** 2026-12-08
- **Estado:** aceptada
- **Decidido por:** Ronald Cadiz
- **Referencias:** `odd/tasks/listado-de-facturas.md` (S11, L1); tarea de Notion "T1 Register decisions as ADRs"; `docs/dgii/informe-tecnico-e-cf-v1.0.pdf`, p. 17

## Contexto

Ya existe la página de la factura emitida `/facturas/[id]`. Ronald preguntó si la tabla tendría una opción de editar: no, porque "Las correcciones de un e-CF serán realizadas únicamente mediante el uso de notas de crédito o débito electrónicas" (Informe Técnico e-CF v1.0, p. 17, sección 10). Las notas 33/34 son de la Fase 5 y la anulación es una decisión pendiente del `CLAUDE.md`.

## Opciones consideradas

1. **Toda la fila** — a favor: área de clic grande, igual que Clientes y Servicios / en contra: la fila no es un enlace nativo.
2. **Enlace en el e-NCF** — a favor: enlace nativo (pestaña nueva, lector de pantalla) / en contra: área de clic pequeña.
3. **Fila + enlace en el e-NCF** — a favor: las dos ventajas / en contra: dos formas de hacer lo mismo.

## Decisión

Un clic, o Enter con el foco, en cualquier parte de la fila o de la tarjeta abre `/facturas/[id]`. La tabla no tiene acción de editar.

## Por qué

En palabras de Ronald: "Es lo ideal porque es la única acción que se puede realizar".

## Consecuencias

- La fila tiene que ser alcanzable con el teclado y anunciar que abre la factura.
- Cuando existan las notas de crédito y débito (Fase 5), sus acciones se añadirían en la página de la factura, no necesariamente en la tabla.
