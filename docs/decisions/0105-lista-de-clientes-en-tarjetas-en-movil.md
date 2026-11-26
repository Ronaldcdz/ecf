# 0105 — Lista de clientes en tarjetas en móvil

- **Fecha:** 2026-11-26
- **Estado:** aceptada
- **Decidido por:** Ronald Cadiz
- **Referencias:** `odd/tasks/gestion-de-clientes.md` (S14, T2, T7); [0090](0090-crear-y-editar-clientes-en-un-modal.md), [0099](0099-columnas-orden-y-sin-paginacion-de-la-lista.md); tarea de Notion "T2 Design the client list and the create/edit modal in Claude Design"

## Contexto

En escritorio la lista es una tabla con razón social, documento, correo y provincia, más "Editar" (ADR 0099). En un teléfono esa tabla no cabe. Había que decidir cómo se ve la lista en pantallas pequeñas.

## Opciones consideradas

1. **Tarjetas: una por cliente, con razón social, documento y provincia; tocar la tarjeta abre el modal de edición** — a favor: se lee bien en pantallas pequeñas y es fácil de tocar / en contra: dos vistas de la lista que diseñar y probar.
2. **Tabla con desplazamiento horizontal** — a favor: una sola vista / en contra: hay que desplazarse para ver los datos y el botón "Editar".
3. **Tabla corta (solo razón social y documento, más "Editar")** — a favor: una sola vista que cabe / en contra: se pierde información en móvil.

## Decisión

En móvil, la lista se muestra como tarjetas, una por cliente. Tocar la tarjeta abre el modal de edición.

## Por qué

En palabras de Ronald: es la mejor experiencia y diseño para el usuario (UI/UX).

## Consecuencias

- La página tiene dos presentaciones de los mismos datos: tabla en escritorio y tarjetas en móvil. La búsqueda, el filtro y el orden son los mismos (vienen del composable).
- La tarjeta completa es un elemento interactivo: debe funcionar con teclado y tener un nombre accesible ("Editar <razón social>").
- El punto de corte entre tabla y tarjetas usa los breakpoints por defecto de Tailwind.
- El E2E de T7 corre también en tamaño móvil.
