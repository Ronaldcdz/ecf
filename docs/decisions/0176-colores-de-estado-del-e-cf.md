# 0176 — Colores y textos de las etiquetas de estado

- **Fecha:** 2026-12-08
- **Estado:** aceptada
- **Decidido por:** Ronald Cadiz
- **Referencias:** `odd/tasks/listado-de-facturas.md` (L4); tarea de Notion "T2 Design the invoice list (filters, table, cards, states) in Claude Design"; canvas "FacturaRD — Layout" v122; [0161](0161-estado-del-e-cf-en-el-listado.md); `docs/dgii/informe-tecnico-e-cf-v1.0.pdf`, p. 15

## Contexto

Cada factura muestra su estado (ADR 0161) en la tabla, en las tarjetas y en el filtro. Los colores semánticos de Nuxt UI ya están definidos en la layer `base` (success, warning, info, error).

## Opciones consideradas

1. **Un color semántico por estado** — a favor: se distingue de un vistazo / en contra: cuatro colores en la lista.
2. **Todas las etiquetas en gris** — a favor: lista sobria / en contra: los rechazados no destacan.

## Decisión

Opción 1, con estilo suave (fondo tenue y texto del color): "Aceptado" en success (verde), "Aceptado condicional" en warning (amarillo), "Rechazado" en error (rojo) y "En proceso" en info (azul). La etiqueta omite el prefijo "e-CF" de los nombres de la DGII.

## Por qué

Ronald aprobó la propuesta del diseño sin cambios ("Aprovado"). Cada etiqueta lleva su texto, así que el estado no depende solo del color (WCAG).

## Consecuencias

- Los nombres completos de la DGII siguen siendo la fuente; la interfaz solo acorta el texto visible.
