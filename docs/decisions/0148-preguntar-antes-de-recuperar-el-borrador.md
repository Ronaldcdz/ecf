# 0148 — Preguntar antes de recuperar el borrador

- **Fecha:** 2026-12-04
- **Estado:** aceptada
- **Decidido por:** Ronald Cadiz
- **Referencias:** `odd/tasks/crear-factura-31-32.md` (S13, L2 decisión 12); tarea de Notion "T1 Register decisions as ADRs" (historia "Crear factura 31/32 con líneas, ITBIS y totales"); [0146](0146-borrador-autoguardado.md)

## Contexto

Al volver a "Nueva factura" con un borrador guardado, había que decidir si el formulario se llena solo o si se pregunta primero.

## Opciones consideradas

1. **Restaurar con aviso** — a favor: el usuario sigue donde lo dejó sin hacer clic / en contra: si quería empezar de cero, tiene que descartar primero.
2. **Preguntar primero** — a favor: el usuario siempre decide / en contra: un clic extra cada vez que hay borrador.

## Decisión

Antes de mostrar el formulario, un modal pregunta si se continúa el borrador o se empieza una factura nueva. Empezar una nueva borra el borrador.

## Por qué

En palabras de Ronald: "En este caso siempre hay que dejar que el usuario decida."

## Consecuencias

- Evita emitir sin darse cuenta datos de una venta vieja, porque el borrador puede tener días (ADR 0146).
