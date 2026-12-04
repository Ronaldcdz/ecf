# 0139 — Los montos se calculan en centavos enteros

- **Fecha:** 2026-12-04
- **Estado:** aceptada
- **Decidido por:** Ronald Cadiz
- **Referencias:** `odd/tasks/crear-factura-31-32.md` (S7, L2 decisión 3); tarea de Notion "T1 Register decisions as ADRs" (historia "Crear factura 31/32 con líneas, ITBIS y totales"); `docs/dgii/informe-tecnico-e-cf-v1.0.pdf` §13; [0136](0136-precio-maximo-del-servicio.md)

## Contexto

En JavaScript, `0.1 + 0.2` da `0.30000000000000004` y `1.005` se guarda como `1.00499999…`, así que un redondeo ingenuo puede dar 1.00 en vez de 1.01. La DGII exige 2 decimales con redondeo hacia arriba desde 5 en el tercer decimal (Informe, §13). Había que decidir cómo representa el cálculo los montos de dinero.

## Opciones consideradas

1. **Centavos enteros** — a favor: sumas exactas, sin dependencias nuevas / en contra: convertir pesos ↔ centavos en la entrada y la salida; el ITBIS se redondea una vez.
2. **Librería decimal (decimal.js, big.js)** — a favor: el código se parece al cálculo de la DGII / en contra: una dependencia más en shared, que también usa la API, y métodos en vez de operadores.
3. **`number` y redondear en cada paso** — a favor: lo más simple de leer / en contra: el redondeo necesita correcciones (`Number.EPSILON`) para casos como 1.005.

## Decisión

El cálculo trabaja en centavos enteros (RD$150.25 → 15025) y convierte a pesos solo al mostrar o guardar. Ronald pidió la recomendación de Claude antes de elegir; Claude recomendó esta opción y Ronald la eligió.

## Por qué

En palabras de Ronald: "Porque así nunca perdemos precisión."

## Consecuencias

- `Math.round(centavos × 18 / 100)` es exacto: `centavos × 18` es entero y el único caso límite (.5) se representa sin error en binario.
- El contrato del precio del servicio no cambia (`number` con 2 decimales, ADR 0129); solo el cálculo usa centavos por dentro.
- El precio máximo (ADR 0136) son unos 10¹¹ centavos, muy por debajo de `Number.MAX_SAFE_INTEGER` (≈ 9 × 10¹⁵).
