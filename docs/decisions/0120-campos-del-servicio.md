# 0120 — Campos del servicio

- **Fecha:** 2026-12-03
- **Estado:** aceptada
- **Decidido por:** Ronald Cadiz
- **Referencias:** `odd/tasks/gestion-de-servicios.md` (S4, L1); `docs/dgii/formato-e-cf-v1.0.pdf` pp. 35–36 y 40 (campos 8–12 y 25 del detalle de ítems); [0121](0121-campos-obligatorios-del-servicio.md), [0127](0127-servicio-sin-codigo-interno.md); tarea de Notion "T1 Register decisions as ADRs"

## Contexto

La historia "Gestión de servicios con tasa de ITBIS" pide un catálogo para facturar rápido y sin errores. Cada línea de un e-CF lleva datos del ítem definidos por la DGII: nombre (campo 8, máx. 80), indicador bien o servicio (campo 9), descripción adicional (campo 10, máx. 1000), unidad de medida (campo 12, Tabla IV), precio unitario (campo 25) e indicador de facturación (campo 4, la tasa de ITBIS). Lo que se guarde en el catálogo es lo que la factura podrá copiar sin que el usuario lo escriba otra vez.

## Opciones consideradas

1. **Mínimo: nombre, precio y tasa** — a favor: el formulario más corto / en contra: la factura tendría que pedir el resto en cada línea.
2. **Medio: mínimo + descripción + bien o servicio** — a favor: cubre los campos obligatorios de la DGII / en contra: sin unidad de medida.
3. **Completo: medio + unidad de medida + código interno** — a favor: el catálogo tiene todo lo que una línea puede llevar / en contra: más campos que mantener.

## Decisión

Opción 3 (completo), con nombre, precio unitario y tasa de ITBIS obligatorios. Después se quitó el código interno (ADR 0127) y se hizo obligatorio el indicador bien o servicio (ADR 0121). Quedan seis campos: nombre, bien o servicio, precio unitario, tasa de ITBIS, descripción adicional y unidad de medida.

## Por qué

En palabras de Ronald: C, pero que los campos de la opción mínima sean obligatorios, para mantener todo lo más sencillo posible.

## Consecuencias

- El esquema del servicio en `packages/shared` tiene seis campos, con los límites de la DGII (nombre 80, descripción 1000).
- La factura podrá llenar cada línea desde el catálogo; el usuario solo escribe la cantidad.
