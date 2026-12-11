# 0179 — Resumen de factura en la respuesta del listado

- **Fecha:** 2026-12-09
- **Estado:** aceptada
- **Decidido por:** Ronald Cadiz
- **Referencias:** `odd/tasks/listado-de-facturas.md` (T3, S4, S11, S12); tarea de Notion "T3 Estado field, list query and list response schemas in packages/shared + tests"; [0158](0158-listado-de-facturas-paginado-en-el-servidor.md)

## Contexto

`GET /api/facturas` devuelve una página de facturas (ADR 0158). La tabla y las tarjetas muestran e-NCF, fecha, cliente, total y estado; al abrir una factura, el detalle completo ya se pide a `GET /api/facturas/:id`. Había que decidir qué trae cada factura de la página.

## Opciones consideradas

1. **Resumen** (id, e-NCF, tipo, fecha, nombre del cliente, total y estado). A favor: respuesta más ligera, solo lo que se muestra. En contra: un esquema más que mantener en `packages/shared`.
2. **Factura completa** (el mismo objeto del detalle, con líneas y totales). A favor: un solo esquema. En contra: cada página pesa más con datos que el listado no usa.

## Decisión

Opción 1: cada elemento del listado es un resumen (`invoiceListItemSchema`). El detalle completo sigue llegando de `GET /api/facturas/:id`.

## Por qué

En palabras de Ronald: "Porque de esta forma sobrecargamos menos al frontend".

## Consecuencias

- Si el listado necesita mostrar otra columna, hay que añadirla al esquema del resumen y al servidor.
- El nombre del cliente es la copia guardada al emitir la factura; para una factura 32 sin cliente es `null`.
