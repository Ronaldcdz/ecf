# 0097 — Un solo esquema Zod para crear y editar clientes

- **Fecha:** 2026-11-26
- **Estado:** aceptada
- **Decidido por:** Ronald Cadiz
- **Referencias:** `odd/tasks/gestion-de-clientes.md` (S12, Decisión 10); [0086](0086-campos-del-cliente.md), [0092](0092-rechazar-documentos-duplicados.md); tarea de Notion "T1 Register decisions as ADRs"

## Contexto

El mock expone `POST /api/clientes` (crear) y `PUT /api/clientes/:id` (editar). Los esquemas Zod viven en `packages/shared` y los usan el formulario (`UForm`) y la API. Había que decidir si crear y editar comparten un esquema o cada uno tiene el suyo.

## Opciones consideradas

1. **Dos esquemas, uno para crear y otro para editar** — a favor: cada operación puede tener reglas distintas / en contra: dos esquemas casi iguales que hay que mantener sincronizados.
2. **Un solo esquema para crear y editar** — a favor: una única fuente de verdad, y el formulario del modal es el mismo en los dos casos / en contra: si algún día crear y editar necesitan reglas distintas, habrá que separarlo.

## Decisión

Crear y editar usan el mismo esquema Zod, definido en `packages/shared`.

## Por qué

En palabras de Ronald: porque el usuario podrá editar casi todos los campos.

## Consecuencias

- Se asume que el único campo que el usuario no edita es el `id`, que lo asigna el servidor y viaja en la URL de `PUT`, no en el cuerpo.
- El mismo esquema valida el formulario, el mock y, en la Fase 3, la API real.
- Si en el futuro un campo deja de ser editable (por ejemplo, el documento de un cliente con facturas), hay que revisar esta decisión.
