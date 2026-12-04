# 0125 — Crear y editar servicios en un modal

- **Fecha:** 2026-12-03
- **Estado:** aceptada
- **Decidido por:** Ronald Cadiz
- **Referencias:** `odd/tasks/gestion-de-servicios.md` (S9, L1); [0090](0090-crear-y-editar-clientes-en-un-modal.md); tarea de Notion "T1 Register decisions as ADRs"

## Contexto

Clientes crea y edita en un `UModal` sobre la lista (ADR 0090). Servicios necesita el mismo flujo.

## Opciones consideradas

1. **`UModal` sobre la lista** — a favor: reutiliza el patrón de clientes / en contra: sin URL propia para un servicio.
2. **Página propia (`/servicios/nuevo`, `/servicios/:id`)** — a favor: cada formulario tiene URL / en contra: un patrón distinto al de clientes.
3. **Edición en la fila de la tabla** — a favor: lo más rápido para cambios pequeños / en contra: difícil con seis campos y validación.

## Decisión

Crear y editar en un `UModal` sobre la lista.

## Por qué

En palabras de Ronald: para seguir la misma estructura que clientes.

## Consecuencias

- El modal de servicios sigue el diseño aprobado del modal de clientes, incluido su comportamiento en móvil (ADR 0110).
