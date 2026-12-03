# 0110 — En móvil, el modal de cliente ocupa casi toda la pantalla

- **Fecha:** 2026-11-26
- **Estado:** aceptada
- **Decidido por:** Ronald Cadiz
- **Referencias:** `odd/tasks/gestion-de-clientes.md` (S8, T2, T8); [0090](0090-crear-y-editar-clientes-en-un-modal.md), [0105](0105-lista-de-clientes-en-tarjetas-en-movil.md); tarea de Notion "T2 Design the client list and the create/edit modal in Claude Design"

## Contexto

Crear y editar se hace en un modal (ADR 0090). El formulario tiene siete campos (ADR 0102). Había que decidir cómo se abre ese modal en un teléfono.

## Opciones consideradas

1. **Pantalla completa, con "Cancelar" y "Guardar" fijos abajo** — a favor: todo el espacio para el formulario / en contra: el usuario pierde de vista que está encima de la lista.
2. **El mismo modal centrado de escritorio, con desplazamiento interno** — a favor: un solo diseño / en contra: poco espacio en pantallas pequeñas.
3. **Panel que sube desde abajo (`UDrawer`)** — a favor: patrón móvil conocido / en contra: con siete campos el panel termina ocupando casi toda la pantalla igual.

## Decisión

En móvil, el modal ocupa toda la pantalla salvo un espacio en la parte superior, donde se ve la página de fondo. "Cancelar" y "Guardar" quedan fijos abajo.

## Por qué

En palabras de Ronald: pantalla completa, pero dejando un espacio entre la parte superior de la página y el modal, porque es la tendencia actual.

## Consecuencias

- El espacio superior deja ver que el modal está encima de la lista, como las hojas de las apps de iOS.
- Hay que comprobar en T8 si `UModal` de Nuxt UI permite este tamaño con sus opciones o clases de tema, sin valores arbitrarios de Tailwind (CLAUDE.md).
- Los botones fijos abajo no deben tapar el último campo cuando aparece el teclado del teléfono; el E2E móvil de T8 lo revisa.
