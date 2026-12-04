# 0130 — Lista de servicios igual que la de clientes

- **Fecha:** 2026-12-03
- **Estado:** aceptada
- **Decidido por:** Ronald Cadiz
- **Referencias:** `odd/tasks/gestion-de-servicios.md` (S12, L1); [0088](0088-busqueda-de-clientes-en-el-navegador.md), [0099](0099-columnas-orden-y-sin-paginacion-de-la-lista.md); tarea de Notion "T1 Register decisions as ADRs"

## Contexto

La lista de clientes busca en el navegador mientras se escribe, ordena A–Z, no pagina y tiene un filtro por provincia (ADR 0088, 0099, 0103).

## Opciones consideradas

1. **Igual que clientes, sin filtro** — a favor: mismo patrón, menos trabajo / en contra: sin forma de ver solo una tasa.
2. **Igual + filtro por tasa de ITBIS** — a favor: ver, por ejemplo, solo los exentos / en contra: un control más.
3. **Otra combinación** — sin propuesta concreta.

## Decisión

Columnas nombre, bien o servicio, precio y tasa de ITBIS, más "Editar". La búsqueda corre en el navegador y mira nombre y descripción. Orden A–Z por nombre, sin paginación ni filtros.

## Por qué

En palabras de Ronald: para hacerlo igual; después se puede agregar sencillo.

## Consecuencias

- El filtro por tasa queda como mejora fácil si se necesita.
