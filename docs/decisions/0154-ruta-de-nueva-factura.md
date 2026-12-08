# 0154 — La pantalla "Nueva factura" vive en `/facturas/nueva`

- **Fecha:** 2026-12-04
- **Estado:** aceptada
- **Decidido por:** Ronald Cadiz
- **Referencias:** `odd/tasks/crear-factura-31-32.md` (S1, S5, L10); tarea de Notion "T7 Nueva factura form: header fields and states"; [0040](0040-orden-del-menu-facturas-primero.md); [0137](0137-al-emitir-se-abre-la-factura-emitida.md)

## Contexto

El ADR 0040 dice que "Nueva factura" se abre desde la página de Facturas, no desde el menú. La factura emitida se abre en `/facturas/[id]` (ADR 0137). Faltaba la URL del formulario.

## Opciones consideradas

1. **`/facturas/nueva`** — a favor: en español, como el texto de la interfaz, y sigue la jerarquía Facturas › Nueva factura / en contra: hay que cuidar que "nueva" no se lea como un id (en Nuxt la ruta fija gana sobre `[id]`).
2. **`/facturas/new`** — a favor: en inglés, como el código / en contra: el usuario ve una URL en inglés.
3. **`/nueva-factura`** — a favor: nunca choca con `[id]` / en contra: rompe la jerarquía del breadcrumb.

## Decisión

El formulario vive en `/facturas/nueva`, y la página de Facturas tiene un botón "Nueva factura" que lleva a él.

## Por qué

En palabras de Ronald: "Así no se confunde."

## Consecuencias

- `pages/facturas.vue` pasa a `pages/facturas/index.vue`, para que `/facturas/nueva` y `/facturas/[id]` sean páginas hermanas.
- Como los ids de factura son UUID, "nueva" nunca puede ser el id de una factura.
