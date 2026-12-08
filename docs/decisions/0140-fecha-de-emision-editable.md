# 0140 — Fecha de emisión: hoy por defecto, editable

- **Fecha:** 2026-12-04
- **Estado:** aceptada
- **Decidido por:** Ronald Cadiz
- **Referencias:** `odd/tasks/crear-factura-31-32.md` (S8, L2 decisión 4); tarea de Notion "T1 Register decisions as ADRs" (historia "Crear factura 31/32 con líneas, ITBIS y totales"); `docs/dgii/formato-e-cf-v1.0.pdf` campo 37, p. 11; [0050](0050-tipo-de-pago-y-una-forma-de-pago.md)

## Contexto

Cada e-CF lleva `FechaEmision`. La DGII solo exige el formato `dd-MM-AAAA` y que no sea anterior a la fecha de inicio del emisor como facturador electrónico (Formato, campo 37, p. 11). Había que decidir si el usuario puede cambiarla.

## Opciones consideradas

1. **Siempre hoy, fija** — a favor: nada que validar / en contra: una venta de ayer que se olvidó facturar sale con la fecha de hoy.
2. **Hoy por defecto, editable** — a favor: permite facturar ventas de días anteriores / en contra: hay que decidir y validar límites, y la fecha límite de pago (ADR 0050) se compara con este valor.
3. **Editable solo hacia atrás, con un margen fijo** — a favor: corrige olvidos recientes / en contra: el margen es una regla propia, sin fuente en la DGII.

## Decisión

Un selector de fecha que empieza en el día de hoy y se puede cambiar. Los límites se deciden en [0141](0141-fecha-de-emision-no-futura.md).

## Por qué

En palabras de Ronald: "Igual que en la DGII, que pone hoy por defecto pero también deja elegir cualquier fecha, aunque puede que haya que agregar validaciones."

## Consecuencias

- La regla "fecha límite de pago ≥ fecha de emisión" (ADR 0050) se valida contra la fecha elegida, no contra hoy.
