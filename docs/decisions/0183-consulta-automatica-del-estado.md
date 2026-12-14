# 0183 — El detalle consulta solo el estado mientras está "En proceso"

- **Fecha:** 2026-12-14
- **Estado:** aceptada
- **Decidido por:** Ronald Cadiz
- **Referencias:** `odd/tasks/estado-de-cada-e-cf.md` (S7); tarea de Notion "T1 Register decisions as ADRs and document the DGII source"

## Contexto

Una factura recién emitida queda "En proceso" (ADR 0172) y la DGII indica esperar un tiempo prudencial antes de volver a consultar (`docs/dgii/descripcion-tecnica-servicios-dgii.pdf`, "Consulta de resultado e-CF", p. 25).

## Opciones consideradas

1. **Botón "Actualizar estado"** — a favor: es simple / en contra: el usuario tiene que acordarse.
2. **Consulta automática** — a favor: no requiere hacer nada / en contra: hay que programar y probar el temporizador.
3. **Sin mecanismo propio** — a favor: es lo mínimo / en contra: la factura puede parecer atascada.

## Decisión

Opción 2: el detalle consulta automáticamente mientras la factura está "En proceso".

## Por qué

En palabras de Ronald: "Para hacerlo automático".

## Consecuencias

El temporizador debe detenerse al salir de la pantalla y tener un límite de intentos (ADR 0184).
