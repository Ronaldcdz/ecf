# 0203 — El comprobante se imprime en hoja Carta

- **Fecha:** 2026-12-15
- **Estado:** aceptada
- **Decidido por:** Ronald Cadiz
- **Referencias:** `odd/tasks/vista-previa-de-la-factura.md` (S7, T1); tarea de Notion "T1 Register decisions as ADRs and document the DGII source"; `docs/dgii/informe-tecnico-e-cf-v1.0.pdf` §18

## Contexto

El Informe Técnico no fija un tamaño de hoja para la representación impresa (`docs/dgii/informe-tecnico-e-cf-v1.0.pdf`, §18, pp. 28–33). Había que elegir uno para los estilos de impresión.

## Opciones consideradas

1. **Carta (8.5 × 11 in)** — a favor: el tamaño más común en impresoras de oficina en República Dominicana / en contra: —.
2. **A4 (210 × 297 mm)** — a favor: estándar internacional / en contra: en papel carta puede salir recortado o escalado.
3. **Sin fijar** — a favor: se ajusta al papel que elija el usuario / en contra: la paginación no se puede calcular de antemano.

## Decisión

Opción 1. Los estilos de impresión usan `@page { size: letter }`.

## Por qué

Ronald eligió esta opción sin añadir un motivo propio (al pedírselo respondió "Dale"). Pesaron los argumentos a favor que se le presentaron al elegir: es el tamaño más común en las impresoras de oficina del país.

## Consecuencias

- El número de líneas por hoja (ADR 0206) se calcula para Carta.
