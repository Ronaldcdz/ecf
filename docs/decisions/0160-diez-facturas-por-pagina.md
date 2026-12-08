# 0160 — Diez facturas por página, fijas

- **Fecha:** 2026-12-08
- **Estado:** aceptada
- **Decidido por:** Ronald Cadiz
- **Referencias:** `odd/tasks/listado-de-facturas.md` (S5, L1); tarea de Notion "T1 Register decisions as ADRs"

## Contexto

Las páginas numeradas (ADR 0159) necesitan un tamaño de página. En móvil cada factura es una tarjeta, así que el tamaño también decide cuánto scroll hay.

## Opciones consideradas

1. **10 fijas** — a favor: páginas cortas, poco scroll en móvil / en contra: más clics para recorrer un mes.
2. **20 fijas** — a favor: punto medio / en contra: más scroll en móvil.
3. **50 fijas** — a favor: menos paginación / en contra: muchas tarjetas seguidas en móvil.
4. **Elegible por el usuario** — a favor: cada uno ajusta / en contra: un selector más y un parámetro más que validar.

## Decisión

Diez facturas por página, sin selector.

## Por qué

En palabras de Ronald: "Para que se vean más fácil aunque después podremos cambiar a cuantas ver por página".

## Consecuencias

- El tamaño es una constante compartida entre el mock y la página; si más adelante se deja elegir, se convierte en un parámetro de query validado por el esquema.
