# 0182 — El motivo es una lista de mensajes con código y texto

- **Fecha:** 2026-12-14
- **Estado:** aceptada; los nombres de los campos los sustituye el [0194](0194-nombres-del-contrato-en-ingles.md)
- **Decidido por:** Ronald Cadiz
- **Referencias:** `odd/tasks/estado-de-cada-e-cf.md` (S4); tarea de Notion "T1 Register decisions as ADRs and document the DGII source"

## Contexto

La consulta de resultado de la DGII devuelve `mensajes: [{ valor, codigo }]` (`docs/dgii/descripcion-tecnica-servicios-dgii.pdf`, "Consulta de resultado e-CF", p. 23).

## Opciones consideradas

1. **La misma forma que la DGII** — a favor: se conserva el código / en contra: el contrato es algo más grande.
2. **Solo los textos** — a favor: es más simple / en contra: se pierde el código y recuperarlo obliga a cambiar el contrato.

## Decisión

Opción 1: `mensajes: [{ codigo, valor }]`.

## Por qué

En palabras de Ronald: "Para depurarlo cuando haga falta".

## Consecuencias

El documento muestra la forma, no un catálogo de códigos; los mensajes del mock son datos de prueba inventados.
