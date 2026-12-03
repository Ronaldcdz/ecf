# 0111 — El identificador del cliente es un UUID

- **Fecha:** 2026-11-26
- **Estado:** aceptada
- **Decidido por:** Ronald Cadiz
- **Referencias:** `odd/tasks/gestion-de-clientes.md` (S12, T3, T5); [0097](0097-un-solo-esquema-para-crear-y-editar.md); tarea de Notion "T3 Client schemas in packages/shared (document validation, fields, errors) + tests"

## Contexto

Cada cliente guardado necesita un identificador para editarlo (`PUT /api/clientes/:id`). Hoy lo asigna el mock; en la Fase 3 lo asignará PostgreSQL. Había que decidir su formato.

## Opciones consideradas

1. **UUID (texto como `3f2b8c1e-…`)** — a favor: único sin un contador central y difícil de adivinar en una URL / en contra: largo y poco legible.
2. **Número autoincremental (`1`, `2`, `3`…)** — a favor: corto y PostgreSQL lo genera solo / en contra: fácil de adivinar y revela cuántos clientes hay.
3. **El propio número de documento** — a favor: sin campo extra / en contra: el documento se puede editar (ADR 0097), así que la clave cambiaría.

## Decisión

El identificador del cliente es un UUID.

## Por qué

En palabras de Ronald: es la opción más segura y más fácil.

## Consecuencias

- El esquema de `packages/shared` valida el `id` con `z.uuid()`.
- El mock (T5) genera los UUID con `crypto.randomUUID()`, que existe en Node sin dependencias.
- En la Fase 3, la columna de PostgreSQL será de tipo `uuid` (con TypeORM, `@PrimaryGeneratedColumn('uuid')`).
