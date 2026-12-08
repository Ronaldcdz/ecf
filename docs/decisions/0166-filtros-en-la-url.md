# 0166 — Los filtros del listado van en la URL

- **Fecha:** 2026-12-08
- **Estado:** aceptada
- **Decidido por:** Ronald Cadiz
- **Referencias:** `odd/tasks/listado-de-facturas.md` (S10, L1); tarea de Notion "T1 Register decisions as ADRs"; [0159](0159-paginas-numeradas.md)

## Contexto

La página ya va en la URL (ADR 0159). Los filtros pueden ir con ella o vivir solo en el estado de la página.

## Opciones consideradas

1. **En la URL** — a favor: recargar, el botón Atrás o volver desde el detalle conserva los filtros, y el enlace se puede guardar / en contra: hay que traducir entre la URL y el formulario de filtros.
2. **Solo en memoria** — a favor: más simple / en contra: se pierden al recargar o volver, y la página quedaría en la URL sin sus filtros.

## Decisión

Filtros y página van juntos en la query de la URL.

## Por qué

En palabras de Ronald: "Por si se quiere dar click hacia atrás siempre se guarde en el historial".

## Consecuencias

- La URL es la fuente de verdad del listado: el formulario de filtros se llena desde ella y cada cambio la actualiza.
- Una URL con valores no válidos (editada a mano) se valida con el esquema y se ignora lo inválido.
