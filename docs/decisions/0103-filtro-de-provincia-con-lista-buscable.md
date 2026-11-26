# 0103 — Filtro de provincia con lista buscable

- **Fecha:** 2026-11-26
- **Estado:** aceptada
- **Decidido por:** Ronald Cadiz
- **Referencias:** `odd/tasks/gestion-de-clientes.md` (S7, T2); [0087](0087-provincia-y-municipio-con-listas-enlazadas.md), [0089](0089-campos-de-busqueda-y-filtros-de-la-lista.md), [0102](0102-quitar-contacto-del-cliente.md); tarea de Notion "T2 Design the client list and the create/edit modal in Claude Design"

## Contexto

La lista de clientes tiene un solo filtro: provincia (ADR 0089 y 0102). Las provincias vienen de la Tabla III de la DGII, la misma lista del formulario (ADR 0087). Había que decidir qué control usa ese filtro.

## Opciones consideradas

1. **Lista simple (`USelect`) con "Todas" al inicio** — a favor: el control más sencillo / en contra: hay que recorrer toda la lista de provincias para encontrar una.
2. **Lista buscable (`USelectMenu`)** — a favor: el usuario escribe parte del nombre y encuentra la provincia rápido / en contra: un poco más de comportamiento que probar.
3. **Selección múltiple** — a favor: varias provincias a la vez / en contra: más complejo de usar y de mostrar.

## Decisión

El filtro de provincia es una lista buscable (`USelectMenu` de Nuxt UI) con una sola provincia a la vez.

## Por qué

En palabras de Ronald: es fácil de usar y los usuarios pueden ser específicos.

## Consecuencias

- Usa un componente de Nuxt UI, sin componentes propios (CLAUDE.md).
- Necesita una forma de volver a "todas las provincias" (opción "Todas" o botón para limpiar); se define en el diseño de T2.
- El filtro se combina con la búsqueda de texto y se aplica en el navegador (ADR 0088).
- El E2E de la lista (T7) cubre buscar una provincia, filtrar y limpiar el filtro.
