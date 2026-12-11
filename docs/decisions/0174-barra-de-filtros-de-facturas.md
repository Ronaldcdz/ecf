# 0174 — Barra de filtros del listado de facturas

- **Fecha:** 2026-12-08
- **Estado:** aceptada
- **Decidido por:** Ronald Cadiz
- **Referencias:** `odd/tasks/listado-de-facturas.md` (L4); tarea de Notion "T2 Design the invoice list (filters, table, cards, states) in Claude Design"; canvas "FacturaRD — Layout" v122; [0166](0166-filtros-en-la-url.md); [0167](0167-filtros-se-aplican-al-instante.md)

## Contexto

El listado tiene cuatro filtros (fecha, cliente, tipo y estado) que se aplican al instante (ADR 0167). Hacía falta decidir cómo se ven en escritorio.

## Opciones consideradas

1. **Un botón por filtro con su valor** ("Fecha: Todas", "Cliente: Todos", "Tipo: Todos", "Estado: Todos") — a favor: se ve qué filtra cada uno sin abrirlo / en contra: con valores largos la fila crece.
2. **Un solo botón "Filtros" que abre un panel** — a favor: barra corta / en contra: hay que abrir el panel para saber qué está filtrado.

## Decisión

Opción 1. Un filtro activo se marca con borde y fondo de color primario. "Limpiar filtros" aparece solo cuando hay algún filtro activo. "Nueva factura" va a la derecha de la misma fila.

## Por qué

Ronald aprobó la propuesta del diseño sin cambios ("Aprovado"). La propuesta muestra en todo momento qué filtros están aplicados.

## Consecuencias

- Con varios estados elegidos, el botón muestra sus nombres separados por coma ("Rechazado, En proceso").
