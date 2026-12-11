# 0165 — Los filtros de tipo y de estado aceptan varios valores

- **Fecha:** 2026-12-08
- **Estado:** aceptada
- **Decidido por:** Ronald Cadiz
- **Referencias:** `odd/tasks/listado-de-facturas.md` (S9, L1); tarea de Notion "T1 Register decisions as ADRs"

## Contexto

El tipo tiene dos valores (31 crédito fiscal, 32 consumo) y el estado cuatro (ADR 0161).

## Opciones consideradas

1. **Uno solo** — a favor: query simple / en contra: no permite ver, por ejemplo, rechazadas y en proceso juntas.
2. **Varios** — a favor: permite combinaciones / en contra: la query lleva listas.

## Decisión

Selección múltiple en tipo y en estado; vacío significa todos. La query repite el parámetro (`?estado=rechazado&estado=en-proceso`).

## Por qué

En palabras de Ronald: "Para tener más variedad a la hora de buscarlo".

## Consecuencias

- Con un solo valor el parámetro llega como texto y con varios como lista; el esquema de la query en `packages/shared` acepta ambos y los normaliza a lista.
