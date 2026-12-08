# 0145 — Al salir sin emitir: confirmación y borrador

- **Fecha:** 2026-12-04
- **Estado:** aceptada
- **Decidido por:** Ronald Cadiz
- **Referencias:** `odd/tasks/crear-factura-31-32.md` (S12, L2 decisión 9); tarea de Notion "T1 Register decisions as ADRs" (historia "Crear factura 31/32 con líneas, ITBIS y totales")

## Contexto

Si el usuario escribió datos en la factura y se va de la página sin emitir (menú, botón atrás, cerrar pestaña), había que decidir qué pasa con esos datos.

## Opciones consideradas

1. **Pedir confirmación** — a favor: evita perder trabajo por un clic / en contra: hay que detectar cambios y manejar la navegación interna y la del navegador.
2. **Guardar un borrador local** — a favor: no se pierde nada / en contra: hay que decidir cuándo se descarta, y un borrador viejo puede tener datos que cambiaron.
3. **Salir sin avisar** — a favor: lo más simple, igual que los modales de Clientes y Servicios / en contra: una factura de varias líneas se pierde con un clic.

## Decisión

Ronald respondió con su propia opción: pedir confirmación y también guardar un borrador. Cómo trabajan juntos se decide en [0146](0146-borrador-autoguardado.md).

## Por qué

En palabras de Ronald: "Por si se prefiere hacer otra cosa sin perder los datos que ya se poseen."

## Consecuencias

- Si el borrador se guardara solo y además se pidiera confirmación sin más, la confirmación no tendría propósito; por eso el modal sirve para decidir qué pasa con el borrador (ADR 0146).
