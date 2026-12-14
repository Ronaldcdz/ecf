# 0186 — `secuenciaUtilizada` queda en el contrato sin mostrarse

- **Fecha:** 2026-12-14
- **Estado:** aceptada; los nombres de los campos los sustituye el [0194](0194-nombres-del-contrato-en-ingles.md)
- **Decidido por:** Ronald Cadiz
- **Referencias:** `odd/tasks/estado-de-cada-e-cf.md` (S4); tarea de Notion "T1 Register decisions as ADRs and document the DGII source"

## Contexto

La DGII indica con `secuenciaUtilizada` si el e-NCF de un rechazado puede reutilizarse: `true` no, `false` sí (`docs/dgii/descripcion-tecnica-servicios-dgii.pdf`, "Consulta de resultado e-CF", pp. 24–25).

## Opciones consideradas

1. **Guardarlo y mostrarlo** — a favor: informa al usuario / en contra: la app todavía no reutiliza secuencias.
2. **Guardarlo sin mostrarlo** — a favor: queda listo para gestionar secuencias / en contra: el usuario no ve ese dato.
3. **No incluirlo** — a favor: contrato más pequeño / en contra: habrá que añadirlo después.

## Decisión

Opción 2.

## Por qué

En palabras de Ronald: "El backend se encarga de usarla, nosotros no mientras tanto".

## Consecuencias

La API deberá gestionar la reutilización de secuencias en la Fase 3.
