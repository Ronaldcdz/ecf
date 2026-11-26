# 0109 — Al guardar, el modal se cierra y un toast avisa hasta que el usuario lo cierra

- **Fecha:** 2026-11-26
- **Estado:** aceptada
- **Decidido por:** Ronald Cadiz
- **Referencias:** `odd/tasks/gestion-de-clientes.md` (S1, S8, T2, T8); [0090](0090-crear-y-editar-clientes-en-un-modal.md); tarea de Notion "T2 Design the client list and the create/edit modal in Claude Design"

## Contexto

Crear y editar se hace en un modal (ADR 0090). Había que decidir qué pasa cuando el usuario pulsa "Guardar" y el cliente se guarda bien.

## Opciones consideradas

1. **El modal se cierra y un toast dice "Cliente guardado"; la lista se actualiza** — a favor: confirma el guardado sin bloquear / en contra: un toast que se cierra solo puede pasar desapercibido.
2. **El modal se cierra sin mensaje; solo se actualiza la lista** — a favor: lo más simple / en contra: el usuario no tiene confirmación clara.
3. **El modal sigue abierto con un mensaje de éxito** — a favor: imposible no verlo / en contra: un clic más para cerrar y la lista queda tapada.

## Decisión

Al guardar, el modal se cierra, la lista se actualiza y aparece un toast "Cliente guardado" que no desaparece solo: se queda hasta que el usuario lo cierra.

## Por qué

En palabras de Ronald: el toast no desaparecerá a menos que el usuario haga clic en él, porque quiere que se dé cuenta de que se guardó.

## Consecuencias

- El toast necesita un botón de cerrar visible y accesible por teclado.
- Si el usuario guarda varios clientes seguidos, se pueden acumular toasts; el diseño de T2 debe mostrar cómo se ven y la implementación (T8) debe decidir si se reemplazan o se apilan.
- En T8 hay que confirmar en la documentación de Nuxt UI cómo se desactiva el cierre automático del toast (`useToast`), sin suponerlo.
- Un toast que no se cierra solo cumple con WCAG 2.2.1 (sin límites de tiempo).
