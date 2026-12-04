# 0151 — Monto máximo por línea de factura

- **Fecha:** 2026-12-04
- **Estado:** aceptada
- **Decidido por:** Ronald Cadiz
- **Referencias:** `odd/tasks/crear-factura-31-32.md` (S9, L7); tarea de Notion "T4 Invoice schema in packages/shared + tests"; [0136](0136-precio-maximo-del-servicio.md); [0139](0139-montos-en-centavos-enteros.md)

## Contexto

El cálculo de totales (T3) trabaja en centavos enteros y usa BigInt para los productos intermedios. Si un resultado no cabe exacto en un `number` de JavaScript (unos RD$90 billones en centavos), lanza un error en vez de perder centavos. Con el precio máximo de RD$999,999,999.99 (ADR 0136), una cantidad muy grande o la suma de 100 líneas podrían llegar a ese error. El esquema de la factura necesitaba un límite para que una factura válida nunca lo alcance.

## Opciones consideradas

1. **Monto máximo por línea** — a favor: cada línea (precio × cantidad) llega como máximo a RD$999,999,999.99, el mismo tope que el precio, y con 100 líneas el total queda muy por debajo del límite / en contra: el error aparece en el monto, no en la cantidad escrita.
2. **Cantidad máxima fija y total máximo** — a favor: el mensaje sale en el campo escrito / en contra: dos reglas propias, y el número de la cantidad es arbitrario.
3. **Solo un total máximo** — a favor: una sola regla / en contra: el error aparece en el resumen, y una línea enorme podría pasarse del límite dentro del cálculo antes de sumar.

## Decisión

Precio × cantidad de cada línea no puede pasar de RD$999,999,999.99. Si pasa, la cantidad muestra "El monto de la línea no puede pasar de RD$999,999,999.99.".

## Por qué

En palabras de Ronald: "Porque reutiliza un tope que ya existe y garantiza que el total nunca se pase del límite."

## Consecuencias

- 100 líneas en el tope, más el ITBIS, dan unos RD$1.2 × 10¹¹, muy lejos del límite de un `number` exacto.
- La comparación se hace con BigInt antes de calcular la línea, así que una cantidad absurda (por ejemplo 10¹⁵) da el mensaje y nunca una excepción.
