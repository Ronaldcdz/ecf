# 0187 — Los mensajes se muestran solo en las rechazadas

- **Fecha:** 2026-12-14
- **Estado:** aceptada
- **Decidido por:** Ronald Cadiz
- **Referencias:** `odd/tasks/estado-de-cada-e-cf.md` (S10); tarea de Notion "T1 Register decisions as ADRs and document the DGII source"

## Contexto

Un "Aceptado condicional" también significa que algo no cumplió, aunque sin rechazo (`docs/dgii/descripcion-tecnica-servicios-dgii.pdf`, "Consulta de resultado e-CF", p. 25). El criterio de la historia solo pide el motivo en el rechazo.

## Opciones consideradas

1. **Solo en "Rechazado"** — a favor: cumple el criterio y es menos que diseñar / en contra: del condicional solo se ve el badge.
2. **También en "Aceptado condicional"** — a favor: el usuario sabe qué corregir / en contra: una vista más que diseñar y probar.

## Decisión

Opción 1.

## Por qué

En palabras de Ronald: "Porque es la única importante que necesitamos saber la razón".

## Consecuencias

Los mensajes de un condicional llegan en el contrato pero no se muestran.
