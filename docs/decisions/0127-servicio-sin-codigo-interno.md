# 0127 — El servicio no tiene código interno

- **Fecha:** 2026-12-03
- **Estado:** aceptada
- **Decidido por:** Ronald Cadiz
- **Referencias:** `odd/tasks/gestion-de-servicios.md` (S4, L1); `docs/dgii/formato-e-cf-v1.0.pdf` p. 35 (`<TablaCodigosItem>`: `<TipoCodigo>` y `<CodigoItem>`); [0120](0120-campos-del-servicio.md); tarea de Notion "T1 Register decisions as ADRs"

## Contexto

El ADR 0120 incluía un código interno. Al preguntar por duplicados, Ronald notó que el código solo puede repetirse si el usuario lo elige. En la DGII, el código del ítem es opcional, texto libre de hasta 35 caracteres sin validación, con un tipo (EAN, PLU, DUN o Interna). Ronald no estaba seguro y pidió una recomendación.

## Opciones consideradas

1. **Lo escribe el usuario** — a favor: sirve si el negocio ya tiene códigos / en contra: puede repetirse y habría que decidir su validación.
2. **Lo genera el sistema** — a favor: nunca se repite / en contra: un contador más (una secuencia en PostgreSQL en la Fase 3) que no aporta nada que el id interno no dé.
3. **Quitarlo** — a favor: menos campos; la DGII no lo exige / en contra: si se necesita, hay que agregarlo después.

## Decisión

El servicio no tiene código interno.

## Por qué

Claude recomendó la opción 3: nadie lo necesita todavía, va con la preferencia de Ronald por lo más sencillo y, como es opcional, se puede agregar después sin romper los servicios existentes. Ronald lo aceptó: "Dale con la C".

## Consecuencias

- Los servicios se identifican por su id interno y se buscan por nombre.
- Si un día hacen falta códigos, se agrega un campo opcional con su regla de duplicados.
