# 0089 — Campos de búsqueda y filtros de la lista de clientes

- **Fecha:** 2026-11-26
- **Estado:** aceptada
- **Decidido por:** Ronald Cadiz
- **Referencias:** `odd/tasks/gestion-de-clientes.md` (S7, S14, Decisión 3b, L2); [0088](0088-busqueda-de-clientes-en-el-navegador.md); tarea de Notion "T1 Register decisions as ADRs"

## Contexto

La búsqueda se hace en el navegador (ADR 0088). Había que decidir qué columnas de la lista entran en la búsqueda de texto. Las columnas de la lista son razón social, documento, correo, contacto y provincia.

## Opciones consideradas

1. **Buscar solo en razón social** — a favor: simple y sin resultados inesperados / en contra: no se encuentra a un cliente por su documento o correo.
2. **Buscar en todas las columnas visibles** — a favor: un solo cuadro lo encuentra todo / en contra: un texto como "santo" puede coincidir con provincias o contactos y llenar la lista de resultados que no se buscaban.
3. **Buscar en razón social, documento y correo; contacto y provincia funcionan como filtros** — a favor: la búsqueda de texto queda limitada a lo que identifica al cliente, y las columnas restantes se filtran de forma más precisa / en contra: la pantalla tiene más controles que diseñar.

## Decisión

El cuadro de búsqueda filtra por razón social, número de documento y correo. Contacto y provincia se usan como filtros de la lista, no como parte de la búsqueda de texto. Después el contacto se quitó del cliente (ADR 0102), así que el único filtro es provincia.

## Por qué

En palabras de Ronald: las columnas restantes (contacto y provincia) son más adecuadas para filtrar.

## Consecuencias

- Es un cambio de alcance respecto al ODD original: la lista necesita controles de filtro para contacto y provincia (S7 y L2 del ODD); tras el ADR 0102 solo queda el de provincia. Afecta al diseño de la pantalla (T2) y a la página de la lista (T7).
- El diseño debe definir el tipo de control de cada filtro antes de programarlo (ADR 0023).
- Los filtros también se aplican en el navegador (ADR 0088), así que la API no cambia.
