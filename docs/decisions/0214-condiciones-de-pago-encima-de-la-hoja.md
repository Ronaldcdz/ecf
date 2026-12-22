# 0214 — La factura emitida muestra el pago y el tipo de ingreso encima de la hoja

- **Fecha:** 2026-12-22
- **Estado:** aceptada
- **Decidido por:** Ronald Cadiz
- **Referencias:** `odd/tasks/vista-previa-de-la-factura.md` (S3, T8); `design/vista-previa-factura/05-factura-emitida.html`; ADR 0198 (vista previa en dos lugares)

## Contexto

En el tablero 05, ya aprobado, la hoja sustituye a las tarjetas "Datos del comprobante" y "Líneas". Al programarlo se vio que la hoja no tiene tres datos que esas tarjetas mostraban: el tipo de pago con su fecha límite, el tipo de ingreso y el desglose por tasa de ITBIS.

## Opciones consideradas

1. **La hoja, con el tipo de pago y el tipo de ingreso en una línea pequeña encima** — a favor: se sigue viendo cuándo vence un crédito / en contra: el desglose por tasa deja de mostrarse.
2. **Solo la hoja, como el tablero** — a favor: la página más simple / en contra: esos datos dejan de verse en la app después de emitir.
3. **La hoja y las tarjetas actuales debajo** — a favor: no se pierde nada / en contra: página larga que repite cliente, líneas y totales.

## Decisión

Opción 1.

## Por qué

Ronald eligió la opción recomendada por Claude sin añadir un motivo propio. El motivo propuesto por Claude: la fecha límite de un crédito hace falta después de emitir, y la línea no repite nada de la hoja.

## Consecuencias

- La línea está fuera de la hoja, así que no se imprime.
- El desglose por tasa de ITBIS no se ve en la factura emitida; la API lo sigue devolviendo.
