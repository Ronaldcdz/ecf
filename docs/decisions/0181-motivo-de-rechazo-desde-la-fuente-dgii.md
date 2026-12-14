# 0181 — La forma del motivo de rechazo sale de la documentación oficial

- **Fecha:** 2026-12-14
- **Estado:** aceptada
- **Decidido por:** Ronald Cadiz
- **Referencias:** `odd/tasks/estado-de-cada-e-cf.md` (S3); tarea de Notion "T1 Register decisions as ADRs and document the DGII source"

## Contexto

La historia pide mostrar el motivo cuando hay rechazo, y en `docs/dgii/` no había ningún documento con su formato.

## Opciones consideradas

1. **Conseguir primero la fuente oficial** — a favor: el contrato queda fundamentado / en contra: la historia espera a tener el documento.
2. **Definir una forma propia** — a favor: se avanza enseguida / en contra: quizá haya que ajustarla al conectar el proveedor.

## Decisión

Opción 1. Se añadió `docs/dgii/descripcion-tecnica-servicios-dgii.pdf` y el contrato sigue su respuesta (pp. 22–25).

## Por qué

En palabras de Ronald: "Siempre hay que basarnos en la DGII".

## Consecuencias

El contrato sigue el formato de la DGII, no el del proveedor, que sigue pendiente; la API tendrá que traducir su respuesta a este formato.
