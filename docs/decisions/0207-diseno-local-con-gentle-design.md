# 0207 — El diseño de la vista previa se hace con gentle-design dentro del repo

- **Fecha:** 2026-12-15
- **Estado:** aceptada
- **Decidido por:** Ronald Cadiz
- **Referencias:** `odd/tasks/vista-previa-de-la-factura.md` (S3–S10, T2, L2); tarea de Notion "T2 Design the invoice document (modal, emitted page, printed sheets) in Claude Design"; `design/vista-previa-factura/`

## Contexto

El ADR 0023 pide diseñar cada pantalla antes de programarla, y el ADR 0037 dejó el sistema de diseño en un artifact de Claude (claude.ai). La sesión de trabajo corre en Pi, en la terminal, y no tiene ninguna herramienta para leer ni editar artifacts de claude.ai: ese canvas solo se puede editar desde la conversación de claude.ai donde vive.

## Opciones consideradas

1. **Brief para pegar en el canvas de Claude** — a favor: mantiene el ADR 0037 / en contra: Ronald tiene que copiar el brief y traer la versión aprobada a mano.
2. **Tableros locales con gentle-design** — HTML en `design/vista-previa-factura/`, abiertos en el canvas local de Gentle Shell. A favor: se diseñan, miden y revisan desde la misma sesión, y quedan versionados en el repo / en contra: se aparta del ADR 0037 y hay que mantener los colores alineados con los tokens a mano.

## Decisión

Opción 2 para esta historia. Los tableros usan los valores de los tokens de `apps/web/layers/base/app/assets/css/main.css`.

## Por qué

En palabras de Ronald: "Crealo con gentle-design para ver cómo queda". Después aprobó los tableros: "Aprovado".

## Consecuencias

- Los tableros quedan en el repo, junto al código, y se pueden medir con Playwright (por ejemplo, el desborde de una hoja Carta).
- No sustituye al ADR 0037 en general: el artifact de Claude Design sigue siendo el sistema de diseño. Si se quiere usar gentle-design en las próximas historias, se registra como decisión nueva.
- Los tokens del código siguen siendo la fuente de verdad; si cambian, estos tableros no se actualizan solos.
