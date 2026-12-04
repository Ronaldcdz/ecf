# 0122 — El precio del servicio se guarda sin ITBIS

- **Fecha:** 2026-12-03
- **Estado:** aceptada
- **Decidido por:** Ronald Cadiz
- **Referencias:** `odd/tasks/gestion-de-servicios.md` (S6, L1); `docs/dgii/formato-e-cf-v1.0.pdf` p. 7 (campo 7 `<IndicadorMontoGravado>`); tarea de Notion "T1 Register decisions as ADRs"

## Contexto

La DGII permite expresar los precios de las líneas con o sin ITBIS. El campo `<IndicadorMontoGravado>` del encabezado vale 0 si los montos de las líneas no tienen ITBIS incluido y 1 si lo tienen. El catálogo tiene que decir qué significa el precio guardado, porque cambia el cálculo: con 1,000 a 18 %, "sin ITBIS" da un total de 1,180.00 y "con ITBIS" da 1,000.00 (847.46 + 152.54).

## Opciones consideradas

1. **Sin ITBIS** — a favor: la factura suma el impuesto; cálculo directo / en contra: el usuario tiene que pensar en el precio antes de impuesto.
2. **Con ITBIS incluido** — a favor: se guarda el precio final que paga el cliente / en contra: hay que separar el impuesto dividiendo, con más redondeos.
3. **El usuario elige por servicio** — a favor: flexible / en contra: un indicador más y dos formas de calcular en la misma factura.

## Decisión

El precio se guarda sin ITBIS. La factura calcula y suma el impuesto.

## Por qué

En palabras de Ronald: para que se calcule al final; es lo más sencillo e intuitivo.

## Consecuencias

- Las facturas enviarán `<IndicadorMontoGravado>` = 0, así que el catálogo y el XML dicen lo mismo.
- El ITBIS de una línea será precio × cantidad × tasa, sin dividir entre 1.18.
