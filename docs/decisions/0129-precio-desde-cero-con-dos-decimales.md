# 0129 — Precio desde cero con dos decimales

- **Fecha:** 2026-12-03
- **Estado:** aceptada
- **Decidido por:** Ronald Cadiz
- **Referencias:** `odd/tasks/gestion-de-servicios.md` (S6, L1); `docs/dgii/formato-e-cf-v1.0.pdf` p. 40 (campo 25 `<PrecioUnitarioItem>`); [0122](0122-precio-del-servicio-sin-itbis.md); tarea de Notion "T1 Register decisions as ADRs"

## Contexto

La DGII acepta un precio unitario ≥ 0 con hasta 4 decimales; los montos de ITBIS y totales usan 2. La regla del esquema la usan el formulario, el mock y la API de la Fase 3. Ronald preguntó si importaba y pidió una recomendación.

## Opciones consideradas

1. **Igual que la DGII: desde 0, hasta 4 decimales** — a favor: acepta todo lo que acepta la DGII / en contra: más redondeos y casos borde en el cálculo de la factura.
2. **Mayor que 0, con 2 decimales** — a favor: no acepta precio 0 / en contra: rechaza un caso que la DGII permite, y el campo obligatorio ya detecta un precio vacío.
3. **Desde 0, con 2 decimales** — a favor: dentro de lo que acepta la DGII y con cálculos más simples / en contra: no sirve para precios de 4 decimales.

## Decisión

El precio acepta valores desde 0 con hasta 2 decimales.

## Por qué

Claude recomendó la opción 3: un precio de servicio se escribe con 2 decimales, la factura queda con menos redondeos, nunca se rechaza algo que la DGII acepta y aceptar más decimales después no rompe precios guardados. Ronald lo aceptó: "Dale".

## Consecuencias

- El esquema rechaza precios negativos y con más de 2 decimales.
- Si un día hacen falta 4 decimales, se amplía la regla sin migrar datos.
