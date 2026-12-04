# 0157 — El borrador de factura se guarda con el correo del usuario

- **Fecha:** 2026-12-04
- **Estado:** aceptada
- **Decidido por:** Ronald Cadiz
- **Referencias:** `odd/tasks/crear-factura-31-32.md` (S12, L14); tarea de Notion "T10 Draft autosave, restore and leave modals + E2E"; [0147](0147-borrador-en-el-navegador.md); [0075](0075-cookie-guarda-la-sesion-completa.md)

## Contexto

El borrador de "Nueva factura" se guarda en `localStorage` con una clave por usuario, para que dos personas que usan el mismo navegador no vean el borrador de la otra (ADR 0147, que habla de "el id del usuario"). La sesión del login solo trae el nombre del usuario y el de la empresa; no hay un id de usuario con el que armar la clave.

## Opciones consideradas

1. **Agregar un id al login** — a favor: un id no cambia nunca / en contra: cambia el contrato del login (esquema en `packages/shared`, mock y la API real).
2. **Guardar el correo en la sesión** — a favor: el usuario ya lo escribe al entrar y no se repite entre usuarios; no cambia la respuesta del login / en contra: la sesión guarda un dato más, y una sesión guardada con el formato anterior se trata como cerrada.
3. **Usar el nombre** — a favor: ya está en la sesión, no cambia nada / en contra: dos usuarios con el mismo nombre compartirían el borrador.

## Decisión

La sesión guarda el correo con el que entró el usuario (normalizado como indica el ADR 0074), y la clave del borrador usa ese correo. Precisa el "id del usuario" del ADR 0147.

## Por qué

En palabras de Ronald: "Porque es un identificador único".

## Consecuencias

- La cookie de sesión guarda también el correo. Una cookie sin correo no cumple el formato y se trata como sesión cerrada (ADR 0075): quien tenga una sesión abierta de antes tendrá que entrar de nuevo una vez.
- Si un usuario cambia de correo en el futuro, su borrador anterior queda huérfano en ese navegador. Si la API real llega a dar un id de usuario, conviene revisar esta decisión.
