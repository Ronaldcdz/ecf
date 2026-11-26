# 0088 — La búsqueda de clientes se hace en el navegador

- **Fecha:** 2026-11-26
- **Estado:** aceptada
- **Decidido por:** Ronald Cadiz
- **Referencias:** `odd/tasks/gestion-de-clientes.md` (S7, Decisión 3); tarea de Notion "T1 Register decisions as ADRs"

## Contexto

La historia pide "Listar, crear, editar y buscar clientes". Había que decidir dónde se filtra la lista cuando el usuario escribe en el buscador: en el servidor o en el navegador.

## Opciones consideradas

1. **Búsqueda en el servidor (`GET /api/clientes?q=...`)** — a favor: escala a miles de clientes sin cargar todo en el navegador / en contra: una petición por cada cambio en el buscador y más código en la API y en el mock.
2. **Búsqueda en el navegador: la lista se carga una vez y la página la filtra mientras el usuario escribe** — a favor: respuesta inmediata, sin peticiones extra y menos código / en contra: carga todos los clientes de una vez y no escala a miles.

## Decisión

La lista se carga una vez y el navegador la filtra mientras el usuario escribe.

## Por qué

En palabras de Ronald: porque al inicio la app no tendrá demasiados clientes.

## Consecuencias

- Es coherente con "sin paginación" (S14): ambas decisiones suponen una lista pequeña.
- Si el negocio llega a tener miles de clientes, hay que revisar esta decisión y la de no paginar, y pasar a búsqueda y paginación en el servidor.
- El filtro vive en el composable `useClientes`/la página, no en la API, así que `GET /api/clientes` no recibe parámetros de búsqueda.
