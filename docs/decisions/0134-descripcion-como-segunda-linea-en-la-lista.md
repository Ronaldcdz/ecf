# 0134 — La descripción se ve como segunda línea en la lista

- **Fecha:** 2026-12-03
- **Estado:** aceptada
- **Decidido por:** Ronald Cadiz
- **Referencias:** `odd/tasks/gestion-de-servicios.md` (T2, L3); canvas de Claude Design "FacturaRD — Layout" (https://claude.ai/artifact/3g7JXRsoMDMz3JG8vZAunZ), versión 108; [0130](0130-lista-de-servicios-igual-que-clientes.md); tarea de Notion "T2 Design the service list and the create/edit modal in Claude Design"

## Contexto

La búsqueda mira nombre y descripción (ADR 0130), pero la lista no tenía columna de descripción. Un servicio podía aparecer al buscar una palabra que el usuario no veía en la fila.

## Opciones consideradas

1. **Descripción en gris debajo del nombre, en una línea recortada** — a favor: se entiende por qué coincide una búsqueda, sin columna nueva / en contra: filas un poco más altas.
2. **Sin descripción en la lista** — a favor: filas más limpias / en contra: coincidencias de búsqueda sin explicación.

## Decisión

Opción 1. Si un servicio no tiene descripción, se muestra "—".

## Por qué

Ronald aprobó la propuesta del diseño sin cambios ("Aprovado"). La propuesta explica en la misma fila por qué aparece cada resultado.

## Consecuencias

- En móvil la tarjeta no muestra la descripción (ADR 0135).
