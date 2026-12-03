# 0104 — Cambiar el tipo de documento borra el número

- **Fecha:** 2026-11-26
- **Estado:** aceptada
- **Decidido por:** Ronald Cadiz
- **Referencias:** `odd/tasks/gestion-de-clientes.md` (S11, T2, T8); [0094](0094-mascara-en-el-campo-de-documento.md), [0095](0095-la-mascara-sigue-el-tipo-de-documento.md); tarea de Notion "T2 Design the client list and the create/edit modal in Claude Design"

## Contexto

La máscara del documento sigue el tipo elegido (ADR 0095). El ADR 0095 dejó abierto qué pasa si el usuario ya escribió un número y después cambia el tipo (de RNC a cédula o al revés).

## Opciones consideradas

1. **Borrar el número** — a favor: no quedan dígitos de un documento en el formato de otro / en contra: el usuario vuelve a escribir si se equivocó de tipo.
2. **Conservar los dígitos y cambiar el formato** — a favor: no se pierde lo escrito / en contra: el campo muestra un número de un tipo con el formato del otro y queda con error hasta corregirlo.
3. **Preguntar antes de borrar** — a favor: el usuario decide / en contra: un paso más en el formulario.

## Decisión

Al cambiar el tipo de documento, el campo del número se vacía.

## Por qué

En palabras de Ronald: porque son dos opciones diferentes (el RNC y la cédula son documentos distintos).

## Consecuencias

- El formulario (T8) vacía el número cuando cambia el tipo; `useDocumentMask` no necesita convertir un formato en otro.
- Al editar un cliente, cambiar el tipo también borra su número; el usuario debe escribir el nuevo antes de guardar.
- El E2E de T8 cubre: escribir un RNC, cambiar a cédula y comprobar que el campo queda vacío.
