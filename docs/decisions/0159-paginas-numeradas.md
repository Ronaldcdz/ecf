# 0159 — El listado de facturas usa páginas numeradas

- **Fecha:** 2026-12-08
- **Estado:** aceptada
- **Decidido por:** Ronald Cadiz
- **Referencias:** `odd/tasks/listado-de-facturas.md` (S5, L1); tarea de Notion "T1 Register decisions as ADRs"; [0158](0158-listado-de-facturas-paginado-en-el-servidor.md)

## Contexto

Con la paginación en el servidor (ADR 0158) hay que elegir cómo pasa el usuario de una página a otra.

## Opciones consideradas

1. **Páginas numeradas** — a favor: se puede saltar a una página concreta y el número va en la URL; UPagination de Nuxt UI ya lo resuelve / en contra: más controles en pantalla.
2. **Botón "Cargar más"** — a favor: cómodo en móvil / en contra: no se puede saltar a una página ni compartir la posición, y la lista en memoria crece.
3. **Scroll infinito** — a favor: fluido / en contra: difícil con teclado y lector de pantalla, y el pie de página queda inalcanzable.

## Decisión

Páginas numeradas con UPagination, con anterior y siguiente, y el número de página en la URL.

## Por qué

En palabras de Ronald: "Para no sobrecargar el frontend".

## Consecuencias

- En pantalla solo hay una página de facturas a la vez; la lista no se acumula.
- Volver desde el detalle de una factura regresa a la misma página porque está en la URL.
