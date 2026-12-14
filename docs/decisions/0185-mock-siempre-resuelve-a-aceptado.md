# 0185 — El mock siempre resuelve "En proceso" a "Aceptado"

- **Fecha:** 2026-12-14
- **Estado:** aceptada
- **Decidido por:** Ronald Cadiz
- **Referencias:** `odd/tasks/estado-de-cada-e-cf.md` (S6); tarea de Notion "T1 Register decisions as ADRs and document the DGII source"

## Contexto

Sin DGII ni proveedor, el mock tiene que decidir el resultado de una factura "En proceso".

## Opciones consideradas

1. **Siempre "Aceptado"** — a favor: es lo más simple / en contra: no se puede provocar un rechazo desde el formulario.
2. **Según una regla fija** — a favor: se puede enseñar cada caso / en contra: el mock tendría datos especiales.
3. **Al azar** — a favor: se parece a la vida real / en contra: no es repetible en los tests ni en la demo.

## Decisión

Opción 1. Los rechazados y aceptados condicionales solo vienen de las facturas de ejemplo.

## Por qué

En palabras de Ronald: "En lo que nos integramos con alguna API".

## Consecuencias

En la demo, el rechazo se enseña con una factura de ejemplo.
