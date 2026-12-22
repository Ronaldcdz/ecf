# 0205 — Una marca de no válido distinta para el borrador y para la factura emitida

- **Fecha:** 2026-12-15
- **Estado:** aceptada
- **Decidido por:** Ronald Cadiz
- **Referencias:** `odd/tasks/vista-previa-de-la-factura.md` (S8, T1); tarea de Notion "T1 Register decisions as ADRs and document the DGII source"; [0201](0201-imprimir-activo-con-marca-de-no-valido.md)

## Contexto

Con "Imprimir" activo (ADR 0201), cada hoja lleva una marca de no válido. El borrador no tiene e-NCF; la factura emitida sí lo tiene, pero no tiene firma ni QR.

## Opciones consideradas

1. **Una marca para cada caso** — borrador: "BORRADOR — Sin e-NCF. No válido como comprobante fiscal."; emitida: "Vista previa — No válido como comprobante fiscal hasta tener código QR.". A favor: explica por qué no vale en cada caso / en contra: dos textos.
2. **La misma marca** — "Vista previa — No válido como comprobante fiscal.". A favor: un solo texto / en contra: no dice qué falta.

## Decisión

Opción 1.

## Por qué

Ronald eligió esta opción sin añadir un motivo propio (al pedírselo respondió "Dale"). Pesaron los argumentos a favor que se le presentaron al elegir: cada marca explica qué le falta a ese papel.

## Consecuencias

- Los dos textos son parte de la interfaz y se prueban tal cual.
