# 0135 — Tarjetas de servicios en móvil

- **Fecha:** 2026-12-03
- **Estado:** aceptada
- **Decidido por:** Ronald Cadiz
- **Referencias:** `odd/tasks/gestion-de-servicios.md` (T2, L3); canvas de Claude Design "FacturaRD — Layout" (https://claude.ai/artifact/3g7JXRsoMDMz3JG8vZAunZ), versión 108; [0105](0105-lista-de-clientes-en-tarjetas-en-movil.md); tarea de Notion "T2 Design the service list and the create/edit modal in Claude Design"

## Contexto

En móvil, clientes usa tarjetas en lugar de tabla (ADR 0105). Servicios necesitaba decidir qué datos van en cada tarjeta.

## Opciones consideradas

1. **Nombre y precio arriba; tipo y una etiqueta "ITBIS 18 %" abajo** — a favor: lo más consultado (nombre y precio) se lee primero / en contra: sin descripción.
2. **Las cuatro columnas de la tabla una debajo de otra** — a favor: todo visible / en contra: tarjetas altas y menos servicios por pantalla.

## Decisión

Opción 1. El modal en móvil ocupa casi toda la pantalla, como el de clientes (ADR 0110), con los campos en una sola columna.

## Por qué

Ronald aprobó la propuesta del diseño sin cambios ("Aprovado"). La propuesta prioriza lo que se consulta al facturar: nombre y precio.

## Consecuencias

- La descripción solo se ve en escritorio y en el modal de edición.
