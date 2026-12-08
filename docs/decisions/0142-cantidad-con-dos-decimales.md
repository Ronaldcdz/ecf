# 0142 — La cantidad acepta hasta 2 decimales

- **Fecha:** 2026-12-04
- **Estado:** aceptada
- **Decidido por:** Ronald Cadiz
- **Referencias:** `odd/tasks/crear-factura-31-32.md` (S9, L2 decisión 6); tarea de Notion "T1 Register decisions as ADRs" (historia "Crear factura 31/32 con líneas, ITBIS y totales"); `docs/dgii/formato-e-cf-v1.0.pdf` campo 11, p. 36; [0139](0139-montos-en-centavos-enteros.md)

## Contexto

La DGII define `CantidadItem` como un valor de 16 enteros y 2 decimales, mayor que 0 (Formato, campo 11, p. 36). Había que decidir qué cantidades acepta cada línea del formulario.

## Opciones consideradas

1. **Hasta 2 decimales** — a favor: igual que la DGII; sirve para horas (1.5 h) o peso / en contra: el monto de la línea necesita un redondeo, con su regla y sus tests.
2. **Solo enteros** — a favor: precio × cantidad en centavos es exacto, sin redondeo / en contra: no se puede facturar 1.5 horas.

## Decisión

La cantidad es mayor que 0 y acepta hasta 2 decimales.

## Por qué

En palabras de Ronald: "Para tenerlo igual que en la DGII."

## Consecuencias

- La cantidad también se pasa a enteros (centésimas): `precioCentavos × cantidadCentésimas` es exacto y solo se redondea una vez al dividir entre 100, con la regla del Informe §13.
- Ese redondeo queda dentro de la tolerancia de ±1 por línea que admite la DGII (Informe, §12).
