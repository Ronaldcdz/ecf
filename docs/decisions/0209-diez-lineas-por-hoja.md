# 0209 — Diez líneas de detalle por hoja impresa

- **Fecha:** 2026-12-15
- **Estado:** aceptada
- **Decidido por:** Ronald Cadiz
- **Referencias:** `odd/tasks/vista-previa-de-la-factura.md` (S10, T2, T5); tarea de Notion "T2 Design the invoice document (modal, emitted page, printed sheets) in Claude Design"; `design/vista-previa-factura/`

## Contexto

El encabezado completo se repite en cada hoja (ADR 0206), así que las líneas se reparten con un número fijo por hoja Carta. La última hoja también lleva los totales y el recuadro del QR (ADR 0204). Una descripción larga ocupa dos renglones (el formulario admite hasta 100 líneas).

## Opciones consideradas

Se midió con Playwright el peor caso: la última hoja con todas las descripciones en dos renglones, más totales y QR.

1. **12 líneas** — la hoja se desborda 43 px.
2. **11 líneas** — entra justo, sin margen.
3. **10 líneas** — sobran 43 px.

## Decisión

Opción 3: 10 líneas por hoja.

## Por qué

Ronald aprobó la propuesta sin cambios ("Aprovado"). La propuesta deja margen porque la medición usó la fuente del sistema y la aplicación usa Work Sans, que puede medir distinto.

## Consecuencias

- Una factura de 100 líneas ocupa 10 hojas.
- Si cambian la tipografía, los márgenes o el tamaño de letra de la hoja, hay que volver a medir el peor caso.
- Las descripciones se limitan a dos renglones en la hoja impresa para que la medida se cumpla.
