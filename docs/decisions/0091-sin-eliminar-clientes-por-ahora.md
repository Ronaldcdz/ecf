# 0091 — Sin eliminar clientes en esta historia

- **Fecha:** 2026-11-26
- **Estado:** aceptada
- **Decidido por:** Ronald Cadiz
- **Referencias:** `odd/tasks/gestion-de-clientes.md` (S9, Decisión 5); tarea de Notion "T1 Register decisions as ADRs"

## Contexto

La historia pide listar, crear, editar y buscar clientes. No pide quitar clientes. Había que decidir si incluir alguna forma de quitarlos.

## Opciones consideradas

1. **Eliminar el cliente (borrado definitivo)** — a favor: la lista queda limpia / en contra: una factura emitida a ese cliente quedaría sin su dato, y no se puede deshacer.
2. **Desactivar el cliente (estado inactivo) en esta historia** — a favor: conserva los datos y oculta al cliente / en contra: agrega un campo, un botón y reglas de lista que la historia no pidió.
3. **No quitar clientes en esta historia** — a favor: alcance mínimo, se hace lo que la historia pide / en contra: no se puede limpiar la lista por ahora.

## Decisión

Esta historia no incluye ninguna forma de quitar clientes.

## Por qué

En palabras de Ronald: más adelante se agregará un botón para desactivar clientes.

## Consecuencias

- No hay botón ni ruta de borrado: el mock solo tiene `GET`, `POST` y `PUT` (S12).
- La desactivación futura es una historia aparte. Tocará el esquema del cliente en `packages/shared` (un campo de estado) y la lista (mostrar u ocultar inactivos).
- Los clientes no se borran de forma definitiva, así que las facturas siempre podrán referirse a ellos.
