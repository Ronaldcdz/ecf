# 0168 — Columnas de la tabla de facturas

- **Fecha:** 2026-12-08
- **Estado:** aceptada
- **Decidido por:** Ronald Cadiz
- **Referencias:** `odd/tasks/listado-de-facturas.md` (S11, L1); tarea de Notion "T1 Register decisions as ADRs"

## Contexto

La tabla de escritorio necesita columnas. Como base se propusieron e-NCF, fecha de emisión, cliente, total y estado, y se ofrecieron como extras tipo, RNC/cédula, ITBIS y subtotal.

## Opciones consideradas

1. **Tipo** — el prefijo del e-NCF (E31/E32) ya lo indica.
2. **RNC/cédula** — distingue clientes con nombres parecidos.
3. **ITBIS** — útil para cuadrar la declaración.
4. **Subtotal** — monto antes de ITBIS.
5. **Ninguna extra**.

## Decisión

Solo las cinco columnas base: e-NCF, fecha, cliente, total y estado.

## Por qué

En palabras de Ronald: "Solo mostramos lo relevante".

## Consecuencias

- El resto de los datos se ve al abrir la factura. La respuesta del listado puede traer solo lo que la tabla muestra.
