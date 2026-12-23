# 0215 — La demo guarda los datos en memoria, con id fijos en las facturas de ejemplo

- **Fecha:** 2026-12-22
- **Estado:** aceptada; la parte de guardar los datos en la memoria del servidor fue sustituida por [0225](0225-datos-de-la-demo-en-localstorage.md)
- **Decidido por:** Ronald Cadiz
- **Referencias:** `odd/tasks/publicar-demo-mvp.md` (S5, Decisión 1); [0098](0098-mock-en-memoria-con-clientes-de-ejemplo.md); [Nuxt, Server Storage](https://nuxt.com/docs/4.x/guide/nitro/storage); tarea de Notion "T1 Register decisions as ADRs (0215–0223)"

## Contexto

El mock guarda los datos en la memoria del servidor (ADR 0098). En Vercel puede haber varias instancias y reinicios, y los datos en memoria se pierden al reiniciar y no se comparten entre instancias. Además, las facturas de ejemplo reciben un `id` aleatorio en cada arranque: tras un reinicio, un enlace a una de ellas da "no encontrada".

## Opciones consideradas

1. **Memoria, con `id` fijos en las facturas de ejemplo** — a favor: poco cambio y sin servicios externos / en contra: lo que crea el visitante puede perderse, y los visitantes de una misma instancia ven los datos de los demás
2. **Redis con datos separados por visitante** — a favor: nada se pierde durante la visita y nadie ve datos ajenos / en contra: más trabajo, un servicio externo y credenciales
3. **Redis común para todos** — a favor: los datos persisten / en contra: todos los visitantes los comparten y hay que limpiarlos
4. **Memoria tal como está** — a favor: sin cambios / en contra: también fallan los enlaces a las facturas de ejemplo

## Decisión

Opción 1.

## Por qué

Ronald eligió la opción recomendada por Claude y no añadió un motivo propio. El motivo propuesto por Claude: es lo más simple, sigue el ADR 0098 y la API real reemplaza el mock en la Fase 3.

## Consecuencias

- Los enlaces a las facturas de ejemplo funcionan después de un reinicio.
- Una factura recién emitida puede dejar de existir; el aviso del login lo explica ([0216](0216-aviso-de-demo-en-el-login.md)).
- Hay que comprobarlo en la URL de prueba (T6). Si los datos se pierden durante una visita normal, se reconsidera Redis.
