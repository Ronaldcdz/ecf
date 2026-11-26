# 0112 — Los campos opcionales vacíos se guardan como `null`

- **Fecha:** 2026-11-26
- **Estado:** aceptada
- **Decidido por:** Ronald Cadiz
- **Referencias:** `odd/tasks/gestion-de-clientes.md` (S4, S5, T3); [0100](0100-campos-obligatorios-del-cliente.md); tarea de Notion "T3 Client schemas in packages/shared (document validation, fields, errors) + tests"

## Contexto

Correo, dirección, provincia y municipio son opcionales (ADR 0100). Cuando el usuario deja uno vacío, el formulario envía un texto vacío `""`. Había que decidir qué se guarda en ese caso.

## Opciones consideradas

1. **No guardar el campo (la clave no existe)** — a favor: el objeto guardado es más corto / en contra: hay que comprobar si la clave existe antes de leerla.
2. **Guardar el texto vacío `""`** — a favor: se guarda tal como llega / en contra: `""` y "sin dato" se confunden, y un texto con solo espacios parece un dato.
3. **Guardar `null`** — a favor: la clave siempre existe y `null` significa claramente "sin dato"; es el valor habitual de una columna vacía en PostgreSQL / en contra: hay que convertir `""` en `null`.

## Decisión

Un campo opcional vacío se guarda como `null`.

## Por qué

En palabras de Ronald: porque si el usuario envía `""`, hay que guardarlo como `null`.

## Consecuencias

- El esquema de `packages/shared` quita los espacios de los extremos y convierte `""` (o solo espacios) en `null` antes de validar.
- El cliente guardado siempre tiene las siete claves; las opcionales pueden ser `null`.
- En la Fase 3, esas columnas de PostgreSQL serán `nullable`.
