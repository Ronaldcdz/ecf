# 0206 — El encabezado completo se repite en cada hoja impresa

- **Fecha:** 2026-12-15
- **Estado:** aceptada
- **Decidido por:** Ronald Cadiz
- **Referencias:** `odd/tasks/vista-previa-de-la-factura.md` (S10, T1); tarea de Notion "T1 Register decisions as ADRs and document the DGII source"; `docs/dgii/informe-tecnico-e-cf-v1.0.pdf` §18.2.1, p. 29, nota 41

## Contexto

El Informe dice que, "en caso de existir paginación", el encabezado "debe repetirse en cada página" (`docs/dgii/informe-tecnico-e-cf-v1.0.pdf`, p. 29, nota 41). El formulario admite hasta 100 líneas, así que una factura puede ocupar varias hojas Carta. Repetir el encabezado completo con CSS de impresión no es confiable; repetir la fila de títulos de la tabla sí.

## Opciones consideradas

1. **Solo los títulos de la tabla** — a favor: CSS simple / en contra: no cumple la nota 41.
2. **Encabezado completo en cada hoja** — a favor: cumple la nota 41 ya / en contra: paginar a mano y unos 60–90 min más con tests.

## Decisión

Opción 2. Las líneas se reparten en hojas con un número fijo por hoja; cada hoja repite el encabezado y muestra "Página N de M".

## Por qué

Ronald eligió esta opción sin añadir un motivo propio (al pedírselo respondió "Dale"). Pesaron los argumentos a favor que se le presentaron al elegir: cumple la regla de la DGII desde ahora.

## Consecuencias

- Tarea propia (T5) para repartir las líneas, con tests.
- El número de líneas por hoja sale del diseño aprobado en T2.
