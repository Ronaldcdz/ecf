# 0189 — El detalle muestra un aviso según el estado, siempre visible

- **Fecha:** 2026-12-14
- **Estado:** aceptada
- **Decidido por:** Ronald Cadiz
- **Referencias:** `odd/tasks/estado-de-cada-e-cf.md` (S9); tarea de Notion "T1 Register decisions as ADRs and document the DGII source"

## Contexto

El detalle mostraba siempre "Factura emitida. El proveedor confirmó el comprobante", incluso en una rechazada.

## Opciones consideradas

1. **Un aviso por estado, siempre visible** — a favor: el estado se nota en todo momento / en contra: ocupa espacio también en las aceptadas.
2. **El aviso de "emitida" solo tras emitir** — a favor: pantalla más limpia después / en contra: el estado aceptado solo se ve en el badge.

## Decisión

Opción 1.

## Por qué

En palabras de Ronald: "Para que siempre esté atento".

## Consecuencias

Hay que diseñar un aviso para cada uno de los cuatro estados (T2).
