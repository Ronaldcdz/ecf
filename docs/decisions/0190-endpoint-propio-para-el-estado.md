# 0190 — Endpoint propio para consultar el estado: `GET /api/facturas/:id/estado`

- **Fecha:** 2026-12-14
- **Estado:** aceptada; los nombres de los campos los sustituye el [0194](0194-nombres-del-contrato-en-ingles.md)
- **Decidido por:** Ronald Cadiz
- **Referencias:** `odd/tasks/estado-de-cada-e-cf.md` (S5); tarea de Notion "T1 Register decisions as ADRs and document the DGII source"

## Contexto

La consulta automática (ADR 0183) necesita un endpoint.

## Opciones consideradas

1. **Reusar `GET /api/facturas/:id`** — a favor: nada nuevo en la API / en contra: repite datos que no cambian.
2. **Nuevo `GET /api/facturas/:id/estado`** — a favor: respuesta pequeña, parecida a la consulta de la DGII / en contra: un endpoint, un esquema y tests más.

## Decisión

Opción 2: devuelve solo `estado`, `mensajes` y `secuenciaUtilizada`.

## Por qué

En palabras de Ronald: "Para evitar cargar con datos innecesarios".

## Consecuencias

NestJS tendrá que implementar este endpoint en la Fase 3.
