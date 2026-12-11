# 0177 — Pie de paginación del listado

- **Fecha:** 2026-12-08
- **Estado:** aceptada
- **Decidido por:** Ronald Cadiz
- **Referencias:** `odd/tasks/listado-de-facturas.md` (L4); tarea de Notion "T2 Design the invoice list (filters, table, cards, states) in Claude Design"; canvas "FacturaRD — Layout" v122; [0159](0159-paginas-numeradas.md); [0160](0160-diez-facturas-por-pagina.md)

## Contexto

Las páginas son numeradas (ADR 0159) de 10 facturas (ADR 0160).

## Opciones consideradas

1. **"Mostrando 1–10 de 25" a la izquierda y los controles a la derecha, ocultos con una sola página** — a favor: se sabe dónde se está; no hay controles inútiles / en contra: el pie aparece y desaparece según los filtros.
2. **Pie siempre visible** — a favor: posición fija / en contra: controles sin función con una sola página.

## Decisión

Opción 1 en escritorio. En móvil: anterior, "Página 1 de 3" y siguiente.

## Por qué

Ronald aprobó la propuesta del diseño sin cambios ("Aprovado").

## Consecuencias

- La página se calcula desde el total filtrado que devuelve el servidor (ADR 0158).
