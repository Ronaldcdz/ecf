# 0128 — Se permiten nombres de servicio repetidos

- **Fecha:** 2026-12-03
- **Estado:** aceptada
- **Decidido por:** Ronald Cadiz
- **Referencias:** `odd/tasks/gestion-de-servicios.md` (S11, L1); [0092](0092-rechazar-documentos-duplicados.md); tarea de Notion "T1 Register decisions as ADRs"

## Contexto

Clientes rechaza un documento repetido (ADR 0092). Un servicio no tiene un número oficial como el RNC; sin código interno (ADR 0127), lo único que podría repetirse es el nombre.

## Opciones consideradas

1. **Rechazar un nombre repetido** — a favor: evita duplicados por error / en contra: impide el mismo servicio con dos precios.
2. **Permitir nombres repetidos** — a favor: sin regla extra / en contra: puede haber dos servicios iguales por error.

## Decisión

Se permiten nombres repetidos.

## Por qué

En palabras de Ronald: porque es raro que pase.

## Consecuencias

- El mock no valida nombres únicos y el formulario no tiene error de duplicado.
