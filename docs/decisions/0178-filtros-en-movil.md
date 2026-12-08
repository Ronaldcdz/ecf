# 0178 — Filtros del listado en móvil: botón y panel inferior

- **Fecha:** 2026-12-08
- **Estado:** aceptada
- **Decidido por:** Ronald Cadiz
- **Referencias:** `odd/tasks/listado-de-facturas.md` (L4); tarea de Notion "T2 Design the invoice list (filters, table, cards, states) in Claude Design"; canvas "FacturaRD — Layout" v122; [0167](0167-filtros-se-aplican-al-instante.md); [0170](0170-tarjeta-de-factura-en-movil.md)

## Contexto

Los cuatro botones de filtro no caben en 390 px junto con "Nueva factura".

## Opciones consideradas

1. **Un botón "Filtros" con el número de filtros activos que abre un panel inferior** — a favor: la lista conserva el espacio; el número avisa que hay filtros / en contra: un toque más para ver qué está filtrado.
2. **Los cuatro botones en una fila con desplazamiento horizontal** — a favor: visibles / en contra: filtros escondidos fuera de la pantalla.

## Decisión

Opción 1. El panel tiene la fecha como botones redondeados, el cliente como selector, el tipo ("31 · Crédito fiscal", "32 · Consumo") y el estado como casillas. Abajo, "Limpiar filtros" y "Ver N facturas", que solo cierra el panel: los filtros ya se aplicaron al instante (ADR 0167). El botón de crear dice "Nueva".

## Por qué

Ronald aprobó la propuesta del diseño sin cambios ("Aprovado").

## Consecuencias

- El número de "Ver N facturas" es el total filtrado que ya devolvió el servidor.
