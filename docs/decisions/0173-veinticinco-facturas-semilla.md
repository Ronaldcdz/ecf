# 0173 — El mock trae 25 facturas semilla

- **Fecha:** 2026-12-08
- **Estado:** aceptada
- **Decidido por:** Ronald Cadiz
- **Referencias:** `odd/tasks/listado-de-facturas.md` (S14, L1); tarea de Notion "T1 Register decisions as ADRs"; [0160](0160-diez-facturas-por-pagina.md)

## Contexto

Con 10 facturas por página (ADR 0160), el mock necesita más de 10 para que la paginación se vea y se pruebe.

## Opciones consideradas

1. **25 facturas** — 3 páginas, los 2 tipos, los 4 estados y unos 5 clientes en los últimos 2 meses.
2. **60 facturas** — 6 páginas en 4 meses; paginación con puntos suspensivos.
3. **150 facturas** — 15 páginas en un año; fixtures más grandes.

## Decisión

25 facturas semilla con fechas relativas a hoy, para que "Este mes" nunca quede vacío.

## Por qué

En palabras de Ronald: "Buena cantidad para probar".

## Consecuencias

- Con 3 páginas UPagination no muestra puntos suspensivos; si hace falta probarlos, se cubren con un test que use más datos.
