# 0094 — Máscara en el campo de documento

- **Fecha:** 2026-11-26
- **Estado:** aceptada
- **Decidido por:** Ronald Cadiz
- **Referencias:** `odd/tasks/gestion-de-clientes.md` (S11, Decisión 7b); [0093](0093-validar-documento-solo-longitud-y-digitos.md); tarea de Notion "T1 Register decisions as ADRs"

## Contexto

El RNC y la cédula se escriben normalmente con guiones (`1-01-12345-6` y `001-1234567-8`), pero el sistema guarda solo dígitos (ADR 0093). Había que decidir cómo escribe el documento el usuario en el formulario.

## Opciones consideradas

1. **Campo de texto simple, sin formato** — a favor: nada que programar / en contra: el usuario ve una tira de dígitos difícil de revisar, o escribe guiones que luego hay que quitar.
2. **Máscara: el usuario escribe solo dígitos y los guiones aparecen solos** — a favor: se ve como el documento real y facilita revisarlo, y el valor guardado sigue siendo solo dígitos / en contra: hay que programar y probar la máscara.

## Decisión

El campo de documento tiene una máscara. El usuario escribe dígitos, aparecen los guiones, y el valor guardado son solo dígitos.

## Por qué

En palabras de Ronald: se ve mejor y mantiene la funcionalidad.

## Consecuencias

- La lógica de la máscara vive en un composable propio, `useDocumentMask` (T6), con tests para los casos borde (borrar, pegar, más dígitos de los permitidos).
- La máscara solo cambia lo que se muestra: el esquema de `packages/shared` sigue validando el valor de solo dígitos (ADR 0093).
- El campo debe tener `label` y seguir siendo usable con teclado y lector de pantalla.
