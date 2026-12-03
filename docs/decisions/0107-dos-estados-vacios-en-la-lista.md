# 0107 — Dos estados vacíos en la lista de clientes

- **Fecha:** 2026-11-26
- **Estado:** aceptada
- **Decidido por:** Ronald Cadiz
- **Referencias:** `odd/tasks/gestion-de-clientes.md` (S3, T2, T7); [0089](0089-campos-de-busqueda-y-filtros-de-la-lista.md), [0103](0103-filtro-de-provincia-con-lista-buscable.md); tarea de Notion "T2 Design the client list and the create/edit modal in Claude Design"

## Contexto

La historia pide un estado vacío. La lista puede quedar vacía por dos motivos distintos: el negocio todavía no tiene clientes, o la búsqueda y el filtro de provincia no coinciden con ninguno.

## Opciones consideradas

1. **Dos mensajes distintos.** Sin clientes: "Aún no tienes clientes" con un botón "Nuevo cliente". Sin resultados: "Ningún cliente coincide con la búsqueda" con un botón "Limpiar filtros" — a favor: el usuario sabe por qué la lista está vacía y qué hacer / en contra: dos estados que diseñar y probar.
2. **Un solo mensaje genérico: "No hay clientes para mostrar"** — a favor: un solo estado / en contra: el usuario no sabe si no tiene clientes o si su búsqueda no encontró nada.

## Decisión

La lista tiene dos estados vacíos: uno cuando no hay clientes (con "Nuevo cliente") y otro cuando la búsqueda o el filtro no encuentran resultados (con "Limpiar filtros").

## Por qué

En palabras de Ronald: es más específico sobre qué información se está mostrando.

## Consecuencias

- "Limpiar filtros" vacía el cuadro de búsqueda y el filtro de provincia a la vez.
- Los textos exactos se fijan en el diseño de T2 y se aprueban ahí.
- El E2E de T7 cubre los dos casos: lista sin clientes y búsqueda sin resultados.
