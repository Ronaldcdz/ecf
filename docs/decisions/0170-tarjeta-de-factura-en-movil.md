# 0170 — Tarjeta de factura en móvil: cliente y total arriba

- **Fecha:** 2026-12-08
- **Estado:** aceptada
- **Decidido por:** Ronald Cadiz
- **Referencias:** `odd/tasks/listado-de-facturas.md` (S12, L1); tarea de Notion "T1 Register decisions as ADRs"

## Contexto

En móvil cada factura es una tarjeta con los mismos cinco datos de la tabla (ADR 0168).

## Opciones consideradas

1. **Cliente arriba** — cliente y total arriba; e-NCF, fecha y etiqueta de estado abajo.
2. **e-NCF arriba** — e-NCF y estado arriba; cliente, fecha y total abajo.
3. **Estado arriba** — la etiqueta de estado ancha arriba, luego cliente y total, al final e-NCF y fecha.

## Decisión

Cliente y total arriba; e-NCF, fecha y la etiqueta de estado abajo.

## Por qué

En palabras de Ronald: "La mejor UI/UX".

## Consecuencias

- Sigue el patrón de las tarjetas de Servicios (nombre y precio arriba, detalles abajo).
