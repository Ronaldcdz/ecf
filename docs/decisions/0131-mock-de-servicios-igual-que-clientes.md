# 0131 — Mock de servicios igual que el de clientes

- **Fecha:** 2026-12-03
- **Estado:** aceptada; dónde viven la lógica y los datos fue sustituido por [0225](0225-datos-de-la-demo-en-localstorage.md) y [0226](0226-carpeta-demo-en-web.md)
- **Decidido por:** Ronald Cadiz
- **Referencias:** `odd/tasks/gestion-de-servicios.md` (S13, L1); [0097](0097-un-solo-esquema-para-crear-y-editar.md), [0098](0098-mock-en-memoria-con-clientes-de-ejemplo.md), [0115](0115-logica-del-mock-de-clientes-en-server-utils.md), [0116](0116-retraso-de-600-ms-en-las-rutas-de-clientes.md); tarea de Notion "T1 Register decisions as ADRs"

## Contexto

El mock de clientes guarda los datos en memoria con 20 ejemplos, espera 600 ms, tiene `GET`, `POST` y `PUT /:id` con un solo esquema, y su lógica vive en `server/utils` (ADR 0097, 0098, 0115, 0116).

## Opciones consideradas

1. **Igual que clientes, con 20 servicios** — a favor: mismo patrón; suficientes datos para probar la búsqueda / en contra: ninguno relevante.
2. **Igual, con unos 8 servicios** — a favor: menos datos que escribir / en contra: la lista se prueba con poco contenido.
3. **Otra cosa** — sin propuesta concreta.

## Decisión

`/api/servicios` con `GET`, `POST` y `PUT /:id`, un solo esquema para crear y editar, datos en memoria con 20 servicios de ejemplo que cubren las cuatro tasas, 600 ms de espera y la lógica en `apps/web/server/utils/servicios-store.ts`.

## Por qué

En palabras de Ronald: lo mismo que clientes.

## Consecuencias

- Los cambios se pierden al reiniciar el servidor de desarrollo, como en clientes.
- En la Fase 3 la API de NestJS reemplaza el mock con el mismo contrato de `packages/shared`.
