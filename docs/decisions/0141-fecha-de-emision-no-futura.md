# 0141 — La fecha de emisión no puede ser futura; sin mínimo por ahora

- **Fecha:** 2026-12-04
- **Estado:** aceptada
- **Decidido por:** Ronald Cadiz
- **Referencias:** `odd/tasks/crear-factura-31-32.md` (S8, L2 decisión 5); tarea de Notion "T1 Register decisions as ADRs" (historia "Crear factura 31/32 con líneas, ITBIS y totales"); `docs/dgii/formato-e-cf-v1.0.pdf` campo 37, p. 11; [0140](0140-fecha-de-emision-editable.md)

## Contexto

Con la fecha de emisión editable (ADR 0140) había que fijar sus límites. El mínimo de la DGII es la fecha de inicio del emisor como facturador electrónico, un dato que todavía no existe en el sistema (la empresa activa de Pinia no lo tiene).

## Opciones consideradas

1. **No futura, sin mínimo** — a favor: lo más simple; el mínimo llega con el proveedor en la Fase 3 / en contra: mientras tanto se puede elegir una fecha muy antigua que la DGII rechazaría.
2. **No futura, con el mínimo de la empresa** — a favor: cumple la regla de la DGII desde ahora / en contra: hay que agregar ese dato a la empresa simulada en esta historia.
3. **Sin límites por ahora** — a favor: nada que hacer ahora / en contra: se podrían emitir facturas con fecha futura.

## Decisión

La fecha de emisión no puede ser posterior a hoy. No hay mínimo en esta historia.

## Por qué

En palabras de Ronald: "Esto lo decidirá el backend después."

## Consecuencias

- "Hoy" se calcula en la zona horaria de República Dominicana (`America/Santo_Domingo`, UTC−4), no en UTC: después de las 8:00 p. m., la fecha en UTC ya es mañana.
- En la Fase 3, el backend agrega el mínimo con la fecha de inicio como facturador que dé el proveedor.
