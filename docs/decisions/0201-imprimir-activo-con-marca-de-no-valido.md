# 0201 — "Imprimir" activo, con marca de no válido

- **Fecha:** 2026-12-15
- **Estado:** aceptada
- **Decidido por:** Ronald Cadiz
- **Referencias:** `odd/tasks/vista-previa-de-la-factura.md` (S7, S8, T1); tarea de Notion "T1 Register decisions as ADRs and document the DGII source"; sustituye a [0149](0149-imprimir-desactivado-con-aviso.md)

## Contexto

El criterio de la historia dice "Lista para imprimir (el PDF con QR llega en la Fase 3)". El ADR 0149 dejó "Imprimir" desactivado porque, impreso desde el navegador, "el papel no sería un comprobante válido (sin QR ni código de seguridad)".

## Opciones consideradas

1. **Imprimir activo, marcado como no válido** — estilos de impresión y `window.print()`; la hoja dice que no es un comprobante fiscal válido. A favor: se puede imprimir ya sin confundirlo con un comprobante / en contra: revisa el ADR 0149.
2. **Solo el formato listo, botón desactivado** — a favor: mantiene el ADR 0149 / en contra: no se puede imprimir hasta la Fase 3.
3. **Imprimir solo el borrador** — a favor: la factura emitida sigue sin papel no válido / en contra: comportamiento distinto en cada lugar.

## Decisión

Opción 1. "Imprimir" está activo en el modal y en la factura emitida y llama a `window.print()`; cada hoja lleva la marca de no válido (ADR 0205).

## Por qué

Ronald eligió esta opción sin añadir un motivo propio (al pedírselo respondió "Dale"). Pesaron los argumentos a favor que se le presentaron al elegir: se puede imprimir ya, y la marca evita que el papel se confunda con un comprobante válido.

## Consecuencias

- Sustituye al ADR 0149.
- En la Fase 3, "Imprimir" pasa a usar el PDF del proveedor con QR y la marca desaparece.
