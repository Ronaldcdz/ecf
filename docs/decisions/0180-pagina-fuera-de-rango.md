# 0180 — Página del listado que no existe: estado vacío

- **Fecha:** 2026-12-09
- **Estado:** aceptada
- **Decidido por:** Ronald Cadiz
- **Referencias:** `odd/tasks/listado-de-facturas.md` (T5, S5, S13); tarea de Notion "T5 useFacturas list + filters to URL query and date shortcuts + tests"; [0159](0159-paginas-numeradas.md); [0166](0166-filtros-en-la-url.md)

## Contexto

La página va en la URL (ADR 0159), así que un enlace viejo o una URL editada pueden pedir una página después de la última (por ejemplo `?page=9` con 3 páginas). El servidor responde la página vacía con los totales.

## Opciones consideradas

1. **Ir a la última página**, cambiando la URL sin añadir una entrada al historial. A favor: el usuario ve facturas enseguida. En contra: no se entera de que la página que pidió no existe.
2. **Ir a la primera página**, de la misma forma. A favor: igual de rápido. En contra: igual de silencioso, y además pierde la cercanía a la página pedida.
3. **Mostrar un estado vacío** en esa página, con un enlace para volver a la página 1. A favor: dice con claridad lo que pasó. En contra: un clic más para ver facturas.

## Decisión

Opción 3. La página se queda en la URL pedida y muestra un estado vacío con un enlace a la página 1. Se reconoce porque no trae facturas mientras el total filtrado es mayor que 0 (`isPageOutOfRange`).

## Por qué

En palabras de Ronald: "Para indicar al usuario que esa página no existe".

## Consecuencias

- La página del listado (T6) tiene un tercer estado vacío, distinto de "Aún no tienes facturas" y de "Ninguna factura coincide con los filtros" (S13).
- El servidor no corrige la página: sigue respondiendo la página vacía con los totales.
