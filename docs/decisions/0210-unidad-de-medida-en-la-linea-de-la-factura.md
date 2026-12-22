# 0210 — La unidad de medida se guarda en cada línea de la factura

- **Fecha:** 2026-12-21
- **Estado:** aceptada
- **Decidido por:** Ronald Cadiz
- **Referencias:** `odd/tasks/vista-previa-de-la-factura.md` (S6, T4); ADR 0048 (la línea guarda su copia), ADR 0124 (unidad opcional del servicio); `docs/dgii/formato-e-cf-v1.0.pdf` Tabla IV, pp. 85-87

## Contexto

La hoja impresa muestra la unidad de medida en palabras en cada línea (S6, Informe §18.2). Las líneas de la factura solo guardaban nombre, precio, ITBIS, cantidad y descuento, y la unidad existe solo en el servicio del catálogo.

## Opciones consideradas

1. **Guardarla en cada línea de la factura** — la factura emitida conserva su propia copia, como ya hace con el nombre y el precio (ADR 0048).
2. **Leerla del servicio al imprimir** — no cambia esquemas, pero la factura emitida cambiaría si el servicio se edita o se borra después.
3. **No mostrar la unidad por ahora** — se aparta de S6 y del Informe §18.2.

## Decisión

Opción 1. La línea lleva `unitOfMeasure`: un código de la Tabla IV o `null`.

## Por qué

Ronald eligió "Guardarla en cada línea de la factura". Una factura emitida no debe cambiar cuando cambia el catálogo, igual que con el nombre y el precio, y es lo que necesitará la Fase 3.

## Consecuencias

- La unidad del servicio es opcional (ADR 0124), así que la unidad de la línea también: se copia del servicio al elegirlo y es `null` en una línea escrita a mano.
- Una línea sin unidad se imprime con la celda vacía; no se inventa una unidad.
- Cambian el esquema de línea (entrada y emitida) en `packages/shared`, el mock de emisión, el seed y los fixtures.
