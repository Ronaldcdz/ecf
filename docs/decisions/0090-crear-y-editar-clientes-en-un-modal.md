# 0090 — Crear y editar clientes en un modal

- **Fecha:** 2026-11-26
- **Estado:** aceptada
- **Decidido por:** Ronald Cadiz
- **Referencias:** `odd/tasks/gestion-de-clientes.md` (S8, Decisión 4); [0089](0089-campos-de-busqueda-y-filtros-de-la-lista.md); tarea de Notion "T1 Register decisions as ADRs"

## Contexto

La historia pide crear y editar clientes. Había que decidir dónde se muestra el formulario: en una página aparte, en un panel lateral o encima de la lista.

## Opciones consideradas

1. **Páginas separadas (`/clientes/nuevo` y `/clientes/:id`)** — a favor: cada formulario tiene su propia URL / en contra: el usuario sale de la lista y pierde la búsqueda y los filtros que tenía aplicados.
2. **Panel lateral** — a favor: la lista sigue visible / en contra: el formulario tiene muchos campos y el panel queda estrecho.
3. **Modal (`UModal`) encima de la lista** — a favor: el usuario no pierde su búsqueda ni sus filtros y el formulario tiene espacio / en contra: no hay una URL propia para cada cliente.

## Decisión

Crear y editar se hace en un `UModal` encima de la lista.

## Por qué

En palabras de Ronald: se ve mejor así.

## Consecuencias

- El estado de búsqueda y filtros de la lista (ADR 0089) se conserva mientras el modal está abierto.
- No hay URL para un cliente concreto; si más adelante se necesita (por ejemplo, desde una factura), hay que revisar esta decisión.
- El modal debe cuidar la accesibilidad: foco dentro del modal, cierre con Escape y `label` en todos los campos. `UModal` de Nuxt UI ya cubre el foco y Escape; el E2E de T8 lo comprueba.
