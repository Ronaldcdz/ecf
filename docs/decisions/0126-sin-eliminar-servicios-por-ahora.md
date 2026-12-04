# 0126 — Sin eliminar servicios por ahora

- **Fecha:** 2026-12-03
- **Estado:** aceptada
- **Decidido por:** Ronald Cadiz
- **Referencias:** `odd/tasks/gestion-de-servicios.md` (S10, L1); [0091](0091-sin-eliminar-clientes-por-ahora.md); tarea de Notion "T1 Register decisions as ADRs"

## Contexto

Los precios cambian y algunos servicios dejan de ofrecerse. Las facturas copiarán nombre, precio y tasa en cada línea al facturar, así que ninguna opción afecta a las facturas ya emitidas. Clientes no permite eliminar (ADR 0091).

## Opciones consideradas

1. **No se eliminan** — a favor: igual que clientes / en contra: los servicios viejos se quedan en la lista.
2. **Se desactivan** — a favor: no salen al facturar, pero no se pierden / en contra: un estado más y un filtro.
3. **Se eliminan de verdad** — a favor: la lista queda limpia / en contra: borrado sin vuelta atrás.

## Decisión

No se eliminan servicios en esta historia.

## Por qué

En palabras de Ronald: no se hace por ahora, para ser homogéneos con clientes.

## Consecuencias

- No hay ruta `DELETE` ni botón de eliminar.
- Si la lista crece con servicios que ya no se ofrecen, la opción de desactivar es la candidata natural.
