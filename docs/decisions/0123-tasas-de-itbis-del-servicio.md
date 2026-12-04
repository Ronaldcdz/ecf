# 0123 — Tasas de ITBIS del servicio

- **Fecha:** 2026-12-03
- **Estado:** aceptada
- **Decidido por:** Ronald Cadiz
- **Referencias:** `odd/tasks/gestion-de-servicios.md` (S7, L1); `docs/dgii/formato-e-cf-v1.0.pdf` p. 35 (campo 4 `<IndicadorFacturacion>`); `docs/dgii/informe-tecnico-e-cf-v1.0.pdf` p. 27 (sección 17, bonos de regalo); tarea de Notion "T1 Register decisions as ADRs"

## Contexto

El campo `<IndicadorFacturacion>` tiene cinco valores: 0 = no facturable, 1 = ITBIS 18 %, 2 = ITBIS 16 %, 3 = ITBIS 0 % y 4 = exento. "No facturable" sirve para cobros que todavía no son venta de bienes ni servicios, como la venta de un bono de regalo (informe técnico, sección 17); el ITBIS se aplica después, al usar el bono.

## Opciones consideradas

1. **Las cuatro de impuesto: 18 %, 16 %, 0 % y exento** — a favor: cubre todos los casos de un servicio / en contra: deja fuera "no facturable".
2. **Las cinco de la DGII** — a favor: el formato completo / en contra: "no facturable" no aplica a un catálogo de servicios.
3. **Solo las que usa el negocio hoy** — a favor: la lista más corta / en contra: hay que cambiar el código si cambia el negocio.

## Decisión

Se ofrecen los códigos 1 (18 %), 2 (16 %), 3 (0 %) y 4 (exento). Se guarda el código de la DGII, no el porcentaje.

## Por qué

En palabras de Ronald: para hacerlo igual que en la DGII.

## Consecuencias

- Guardar el código evita confundir exento con 0 %: los dos dan ITBIS 0, pero para la DGII son cosas distintas.
- El XML de la factura copia el código directo.
- Si un día se venden bonos de regalo, se agrega el código 0 sin cambiar los servicios existentes.
