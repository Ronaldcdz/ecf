# 0194 — Los campos de la respuesta de la DGII se nombran en inglés

- **Fecha:** 2026-12-14
- **Estado:** aceptada
- **Decidido por:** Ronald Cadiz
- **Referencias:** `odd/tasks/estado-de-cada-e-cf.md` (S4, S5); tarea de Notion "T3 Status message and status response schemas in shared + tests"; [0182](0182-mensajes-con-codigo-y-texto.md); [0186](0186-secuencia-utilizada-sin-mostrar.md); [0190](0190-endpoint-propio-para-el-estado.md)

## Contexto

Los ADR 0182, 0186 y 0190 nombran los campos como la DGII (`mensajes`, `codigo`, `valor`, `secuenciaUtilizada`), pero la convención del proyecto es escribir el código en inglés y el contrato ya usaba `status`.

## Opciones consideradas

1. **En inglés** — a favor: coherente con el resto del contrato / en contra: hay que traducir los nombres al leer la documentación.
2. **Como la DGII** — a favor: se compara fácil con la documentación / en contra: es una excepción a la convención.

## Decisión

Opción 1: `status`, `messages: [{ code, value }]` y `sequenceUsed`. Sustituye solo los nombres de los ADR 0182, 0186 y 0190; lo demás sigue igual. Los valores (`rechazado`, los textos) siguen en español.

## Por qué

En palabras de Ronald: "Porque ya es como lo tenemos".

## Consecuencias

La API (Fase 3) traduce los nombres de la DGII o del proveedor a estos.
