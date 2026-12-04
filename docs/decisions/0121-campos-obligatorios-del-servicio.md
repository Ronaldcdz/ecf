# 0121 — Campos obligatorios del servicio

- **Fecha:** 2026-12-03
- **Estado:** aceptada
- **Decidido por:** Ronald Cadiz
- **Referencias:** `odd/tasks/gestion-de-servicios.md` (S5, L1); `docs/dgii/formato-e-cf-v1.0.pdf` p. 36 (campo 9 `<IndicadorBienoServicio>`); [0120](0120-campos-del-servicio.md); tarea de Notion "T1 Register decisions as ADRs"

## Contexto

Al elegir los campos (ADR 0120), Ronald pidió que nombre, precio unitario y tasa de ITBIS fueran obligatorios y el resto opcional. Pero el campo 9 `<IndicadorBienoServicio>` (1 = bien, 2 = servicio) tiene obligatoriedad 1 (obligatorio) en los e-CF 31, 32, 33 y 34. Si el catálogo lo dejaba opcional, podía faltar al crear la factura.

## Opciones consideradas

1. **Obligatorio también** — a favor: la factura siempre lo tiene / en contra: un campo más que llenar.
2. **Opcional, con "Servicio" por defecto** — a favor: nunca queda vacío y casi nunca hay que tocarlo / en contra: el valor puede quedar mal sin que el usuario lo note.
3. **Opcional y vacío** — a favor: el formulario más libre / en contra: la pantalla de crear factura tendría que pedirlo.

## Decisión

Bien o servicio es obligatorio. Los campos obligatorios son nombre, bien o servicio, precio unitario y tasa de ITBIS. Descripción adicional y unidad de medida son opcionales.

## Por qué

En palabras de Ronald: para seguirlo como lo tiene la DGII.

## Consecuencias

- El esquema rechaza un servicio sin indicador bien o servicio.
- Los dos campos opcionales también son opcionales (código 3) en la DGII, así que el catálogo nunca deja vacío un dato que el e-CF exige.
