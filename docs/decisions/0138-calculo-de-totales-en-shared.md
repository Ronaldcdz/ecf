# 0138 — El cálculo de totales vive en packages/shared

- **Fecha:** 2026-12-04
- **Estado:** aceptada
- **Decidido por:** Ronald Cadiz
- **Referencias:** `odd/tasks/crear-factura-31-32.md` (S6, L2 decisión 2); tarea de Notion "T1 Register decisions as ADRs" (historia "Crear factura 31/32 con líneas, ITBIS y totales"); [0002](0002-rol-de-claude-code.md)

## Contexto

La factura calcula subtotal, descuentos, ITBIS y total. El formulario necesita el resultado al instante para el panel de resumen (ADR 0051), y la API de la Fase 3 no puede fiarse de los totales que envíe el navegador. Había que decidir dónde vive esa lógica.

## Opciones consideradas

1. **`packages/shared`** — a favor: funciones puras que usan el frontend y la API, con una sola implementación / en contra: shared deja de tener solo tipos y esquemas.
2. **`apps/web` (composable)** — a favor: cerca de la pantalla / en contra: la API necesitaría su propia copia, y las dos copias podrían dar resultados distintos.
3. **Solo en la API (mock)** — a favor: el backend tiene la última palabra / en contra: el resumen no se actualiza al instante; necesita una llamada por cada cambio.

## Decisión

El cálculo vive en `packages/shared` como funciones puras. El formulario las usa para mostrar el resumen; el mock (y luego la API) las usa para recalcular al emitir.

## Por qué

En palabras de Ronald: "Como los dos son JavaScript, al final van a dar el mismo resultado, pero el backend siempre tiene que confirmar."

## Consecuencias

- Las reglas de la DGII del cálculo (redondeo, ITBIS por tasa) quedan en un solo lugar, con sus tests junto a ellas.
- `packages/shared` se compila para la API (CLAUDE.md), así que estas funciones no pueden depender de Nuxt ni del navegador.
- El servidor recalcula siempre: lo que muestra el navegador es solo una vista previa del resultado.
