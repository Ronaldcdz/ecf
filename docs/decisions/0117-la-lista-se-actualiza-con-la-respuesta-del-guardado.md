# 0117 — La lista se actualiza con la respuesta del guardado

- **Fecha:** 2026-11-30
- **Estado:** aceptada
- **Decidido por:** Ronald Cadiz
- **Referencias:** `odd/tasks/gestion-de-clientes.md` (S1, S7, S14, L8); [0099](0099-columnas-orden-y-sin-paginacion-de-la-lista.md); tarea de Notion "T6 useClientes composable + useDocumentMask + tests"

## Contexto

La lista de clientes se carga una vez y la búsqueda filtra en el navegador (S7). Después de crear o editar un cliente, la lista tiene que mostrar el cambio. Había que decidir de dónde sale ese cambio.

## Opciones consideradas

1. **Pedir la lista otra vez al servidor** — a favor: siempre muestra lo que el servidor guarda, ya ordenada / en contra: una segunda llamada (600 ms en el mock) y otro estado de carga después de cada guardado.
2. **Usar la respuesta del guardado** — a favor: la lista cambia al instante, sin una segunda llamada / en contra: la regla del orden A–Z queda en el servidor y en el navegador.

## Decisión

Después de crear o editar, `useClientes` pone el cliente que devolvió el servidor en la lista que ya tiene y la ordena por razón social, de la A a la Z. No vuelve a pedir la lista.

## Por qué

En palabras de Ronald: para no tener que hacer una segunda llamada a la API.

## Consecuencias

- La regla del orden vive una sola vez, en `sortClientes` de `packages/shared`, y la usan el servidor mock y el navegador, para que un cliente guardado caiga en el mismo lugar que pondría el servidor.
- Si dos usuarios usaran la app a la vez, un cliente creado por otro no aparecería hasta recargar la lista. El MVP tiene un solo negocio y un solo usuario, así que se acepta.
- Un guardado que falla no cambia la lista ni su estado: el error llega al formulario.
