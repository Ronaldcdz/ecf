# 0167 — Los filtros se aplican al instante

- **Fecha:** 2026-12-08
- **Estado:** aceptada
- **Decidido por:** Ronald Cadiz
- **Referencias:** `odd/tasks/listado-de-facturas.md` (S10, L1); tarea de Notion "T1 Register decisions as ADRs"

## Contexto

Con los filtros en la URL (ADR 0166) hay que decidir cuándo se aplica un cambio.

## Opciones consideradas

1. **Al instante** — a favor: respuesta inmediata / en contra: varias peticiones si se cambian varios filtros seguidos.
2. **Botón "Aplicar"** — a favor: una sola petición / en contra: un paso más y riesgo de ver filtros que no coinciden con la lista.

## Decisión

Cada cambio de filtro actualiza la URL, vuelve a la página 1 y pide la lista.

## Por qué

En palabras de Ronald: "Más sencillo de entender".

## Consecuencias

- Se cancela la petición anterior cuando llega un cambio nuevo, para que la lista siempre corresponda a los filtros visibles.
