# 0163 — Sin filtros, el listado muestra todas las facturas

- **Fecha:** 2026-12-08
- **Estado:** aceptada
- **Decidido por:** Ronald Cadiz
- **Referencias:** `odd/tasks/listado-de-facturas.md` (S7, L1); tarea de Notion "T1 Register decisions as ADRs"

## Contexto

Hay que decidir qué ve el usuario al abrir `/facturas` sin filtros en la URL.

## Opciones consideradas

1. **Todas** — a favor: nada queda oculto / en contra: con años de datos la paginación es larga.
2. **Este mes** — a favor: responde lo más habitual / en contra: a principios de mes la lista se ve casi vacía.

## Decisión

Sin filtro de fecha: todas las facturas, de la más reciente a la más antigua.

## Por qué

En palabras de Ronald: "Sin filtro porque si se quieren ver algunas en específico solo hay que filtrarlas".

## Consecuencias

- El orden por fecha de emisión descendente es el único orden del listado.
