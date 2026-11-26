# 0108 — Error de carga de la lista en una alerta con "Reintentar"

- **Fecha:** 2026-11-26
- **Estado:** aceptada
- **Decidido por:** Ronald Cadiz
- **Referencias:** `odd/tasks/gestion-de-clientes.md` (S3, T2, T7); [0073](0073-error-de-credenciales-en-alerta.md); tarea de Notion "T2 Design the client list and the create/edit modal in Claude Design"

## Contexto

La historia pide un estado de error. Había que decidir qué ve el usuario si la lista de clientes no se puede cargar (por ejemplo, si el servidor no responde).

## Opciones consideradas

1. **Alerta en la página (`UAlert`) en lugar de la tabla, con un botón "Reintentar"** — a favor: el error se ve donde iba la lista y el usuario puede reintentar sin recargar / en contra: ninguno relevante.
2. **Notificación (toast) en una esquina** — a favor: discreta / en contra: desaparece sola y deja la página vacía sin explicación.
3. **Página de error completa** — a favor: imposible de ignorar / en contra: oculta el resto de la pantalla (buscador, botón "Nuevo cliente") por un error de una sola parte.

## Decisión

Si la lista no carga, se muestra un `UAlert` en lugar de la tabla con el texto "No se pudieron cargar los clientes" y un botón "Reintentar".

## Por qué

En palabras de Ronald: es la experiencia y el diseño más simples para el usuario (UI/UX).

## Consecuencias

- Es coherente con el error de credenciales del login, que también usa una alerta (ADR 0073).
- "Reintentar" vuelve a pedir la lista con el composable `useClientes` (T6), sin recargar la página.
- La alerta debe anunciarse a lectores de pantalla (`role="alert"`).
- El E2E de T7 simula el fallo del mock y comprueba la alerta y el reintento.
