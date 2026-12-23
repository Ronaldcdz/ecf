# 0098 — Mock en memoria con 20 clientes de ejemplo

- **Fecha:** 2026-11-26
- **Estado:** aceptada; dónde se guardan los datos fue sustituido por [0225](0225-datos-de-la-demo-en-localstorage.md)
- **Decidido por:** Ronald Cadiz
- **Referencias:** `odd/tasks/gestion-de-clientes.md` (S13, Decisión 11); [0097](0097-un-solo-esquema-para-crear-y-editar.md); tarea de Notion "T1 Register decisions as ADRs"

## Contexto

El frontend se construye primero con datos simulados: las rutas mock de `apps/web/server/api/` responden como lo hará la API real (Fase 3). Había que decidir dónde guarda los clientes el mock.

## Opciones consideradas

1. **Archivo JSON que guarda los cambios** — a favor: los cambios sobreviven al reinicio del servidor / en contra: el mock escribe en disco, hay que cuidar el archivo y el estado de las pruebas queda sucio entre ejecuciones.
2. **Lista en memoria, con clientes de ejemplo al arrancar** — a favor: sin archivos, y cada arranque deja el mock en un estado conocido, lo que facilita los tests / en contra: los cambios se pierden al reiniciar el servidor de desarrollo.

## Decisión

El mock guarda los clientes en memoria, con 20 clientes de ejemplo al arrancar.

## Por qué

En palabras de Ronald: para mantenerlo simple. (No dio una razón específica para el número 20.)

## Consecuencias

- Al reiniciar el servidor de desarrollo se pierden los clientes creados o editados.
- Los tests E2E parten siempre de los mismos 20 clientes.
- El mock vive solo en `apps/web/server/api/clientes/`; la persistencia real llega con PostgreSQL en la Fase 3 (ADR 0001).
