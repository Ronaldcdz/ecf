# 0096 — Máscara propia, sin librería nueva

- **Fecha:** 2026-11-26
- **Estado:** aceptada
- **Decidido por:** Ronald Cadiz
- **Referencias:** `odd/tasks/gestion-de-clientes.md` (S11, Decisión 9); [0094](0094-mascara-en-el-campo-de-documento.md), [0095](0095-la-mascara-sigue-el-tipo-de-documento.md); tarea de Notion "T1 Register decisions as ADRs"

## Contexto

La máscara del documento (ADR 0094) tiene que darle formato a dígitos según el tipo elegido (ADR 0095). Había que decidir si implementarla con una librería de máscaras o con código propio.

## Opciones consideradas

1. **Una librería de máscaras (por ejemplo `maska` o `vue-the-mask`)** — a favor: resuelve casos borde ya probados por otros / en contra: una dependencia nueva que mantener y actualizar, para solo dos formatos.
2. **Un composable propio, `useDocumentMask`** — a favor: sin dependencias nuevas, el código es pequeño y Ronald puede explicarlo completo / en contra: hay que escribir y probar los casos borde (borrar, pegar, exceso de dígitos).

## Decisión

La máscara se implementa en un composable propio, `useDocumentMask`, sin librería nueva.

## Por qué

En palabras de Ronald: no hace falta una librería para algo tan simple.

## Consecuencias

- `apps/web` no agrega ninguna dependencia nueva (un solo `bun.lock` sin cambios por esta historia).
- Los tests de `useDocumentMask` (T6) son la red de seguridad: incluyen borrar, pegar con guiones y más dígitos de los permitidos.
- Si aparecen más formatos o la máscara se vuelve compleja, hay que revisar esta decisión.
