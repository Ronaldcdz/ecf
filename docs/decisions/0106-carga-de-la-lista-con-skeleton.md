# 0106 — Estado de carga de la lista con skeleton

- **Fecha:** 2026-11-26
- **Estado:** aceptada
- **Decidido por:** Ronald Cadiz
- **Referencias:** `odd/tasks/gestion-de-clientes.md` (S3, T2, T7); [0105](0105-lista-de-clientes-en-tarjetas-en-movil.md); tarea de Notion "T2 Design the client list and the create/edit modal in Claude Design"

## Contexto

La historia pide "Estados de carga, vacío y error". Había que decidir qué ve el usuario mientras se carga la lista de clientes.

## Opciones consideradas

1. **Skeleton: filas (o tarjetas en móvil) grises con la forma de la tabla, con `USkeleton`** — a favor: el usuario ve la forma de la página antes de los datos y la pantalla no salta al llegar / en contra: hay que dibujar el skeleton para tabla y para tarjetas.
2. **Spinner centrado con "Cargando clientes…"** — a favor: simple / en contra: la página cambia de forma de golpe cuando llegan los datos.
3. **Nada especial** — a favor: cero trabajo / en contra: el usuario no sabe si la página está cargando o vacía.

## Decisión

Mientras carga, la lista muestra un skeleton con `USkeleton`: filas en escritorio y tarjetas en móvil.

## Por qué

En palabras de Ronald: es la mejor experiencia y diseño para el usuario (UI/UX).

## Consecuencias

- El skeleton imita la tabla (ADR 0099) y las tarjetas (ADR 0105), así que si cambian las columnas hay que actualizarlo.
- Para lectores de pantalla, la zona de carga debe anunciarse (por ejemplo `aria-busy` y un texto oculto "Cargando clientes").
- El E2E de T7 comprueba que el skeleton aparece y desaparece al llegar los datos.
