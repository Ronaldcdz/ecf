# 0175 — Menú del filtro de fecha: atajos y calendario

- **Fecha:** 2026-12-08
- **Estado:** aceptada
- **Decidido por:** Ronald Cadiz
- **Referencias:** `odd/tasks/listado-de-facturas.md` (L4); tarea de Notion "T2 Design the invoice list (filters, table, cards, states) in Claude Design"; canvas "FacturaRD — Layout" v122; [0162](0162-filtro-de-fecha-con-atajos.md)

## Contexto

El filtro de fecha tiene atajos y un rango personalizado (ADR 0162). Hacía falta decidir cómo se presentan juntos.

## Opciones consideradas

1. **Atajos a la izquierda y un calendario a la derecha** — a favor: todo en un solo menú; el rango se ve marcado / en contra: menú más ancho.
2. **Atajos solos y "Personalizado" abre un segundo paso** — a favor: menú angosto / en contra: un clic más.

## Decisión

Opción 1. Bajo el calendario se lee el rango elegido ("Del 01/11/2026 al 15/11/2026"), y el botón muestra ese mismo texto.

## Por qué

Ronald aprobó la propuesta del diseño sin cambios ("Aprovado").

## Consecuencias

- En móvil los atajos son botones redondeados en el panel de filtros (ADR 0178); "Personalizado" abre el calendario allí.
