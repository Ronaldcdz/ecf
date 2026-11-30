# 0118 — Los avisos de "Cliente guardado" se apilan

- **Fecha:** 2026-11-30
- **Estado:** aceptada
- **Decidido por:** Ronald Cadiz
- **Referencias:** `odd/tasks/gestion-de-clientes.md` (S8, L10); [0109](0109-toast-de-guardado-que-no-se-cierra-solo.md); tarea de Notion "T8 Modal crear/editar cliente"

## Contexto

El aviso "Cliente guardado" no se cierra solo (ADR 0109). Si el usuario guarda varios clientes seguidos, había que decidir qué pasa con los avisos anteriores.

## Opciones consideradas

1. **Reemplazar el aviso anterior** — a favor: la pantalla queda limpia / en contra: el usuario pierde el rastro de los cambios anteriores.
2. **Apilar un aviso por cada guardado** — a favor: cada cambio queda visible / en contra: pueden juntarse varios avisos hasta que el usuario los cierre.

## Decisión

Cada guardado muestra su propio aviso, con el nombre del cliente, y los avisos se apilan. El usuario cierra cada uno con su botón "Cerrar" (también con teclado).

## Por qué

En palabras de Ronald: así el usuario puede ver cada cambio.

## Consecuencias

- Los avisos no tienen límite en el MVP; el usuario los cierra a mano.
- El botón de cierre conserva el nombre "Cerrar" que trae Nuxt UI.
