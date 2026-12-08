# 0143 — Máximo de 100 líneas en el 31 y el 32

- **Fecha:** 2026-12-04
- **Estado:** aceptada
- **Decidido por:** Ronald Cadiz
- **Referencias:** `odd/tasks/crear-factura-31-32.md` (S10, L2 decisión 7); tarea de Notion "T1 Register decisions as ADRs" (historia "Crear factura 31/32 con líneas, ITBIS y totales"); `docs/dgii/formato-e-cf-v1.0.pdf` p. 35 (área `<Item>`, nota 48)

## Contexto

La DGII se contradice sobre el máximo de líneas. En la p. 35 del Formato, el área `<Item>` dice "Se pueden incluir hasta 100 repeticiones". La nota 48 de la misma página dice: "Para la factura de consumo electrónica mayor o igual a DOP$250 mil se tendrá un máximo de mil (1,000) líneas. En caso de que la factura de consumo electrónica sea menor a DOP$250 mil se tendrá un máximo de diez mil (10,000) líneas." Como la regla es ambigua, se preguntó a Ronald antes de implementarla (CLAUDE.md).

## Opciones consideradas

1. **100 para el 31 y el 32** — a favor: cumple las dos lecturas; 100 líneas sobran para un negocio pequeño / en contra: puede ser más estricto de lo necesario para el 32.
2. **Seguir la tabla y la nota** — a favor: lo más literal / en contra: el límite del 32 cambia con el total, que cambia al agregar líneas, y la regla parece invertida.
3. **Sin límite por ahora** — a favor: nada que hacer / en contra: se podría armar una factura que la DGII rechace.

## Decisión

El formulario y el esquema aceptan como máximo 100 líneas, tanto en el 31 como en el 32.

## Por qué

En palabras de Ronald: "Para tener una base común."

## Consecuencias

- En la Fase 3 se aclara el límite real con el proveedor de e-CF; si el 32 admite más, se sube solo para ese tipo.
