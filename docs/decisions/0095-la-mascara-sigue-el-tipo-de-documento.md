# 0095 — La máscara sigue el tipo de documento elegido

- **Fecha:** 2026-11-26
- **Estado:** aceptada
- **Decidido por:** Ronald Cadiz
- **Referencias:** `odd/tasks/gestion-de-clientes.md` (S11, Decisión 8); [0094](0094-mascara-en-el-campo-de-documento.md); tarea de Notion "T1 Register decisions as ADRs"

## Contexto

El formulario tiene un tipo de documento (RNC o cédula) y un número de documento (ADR 0086). El RNC y la cédula tienen formatos distintos (`1-01-12345-6` y `001-1234567-8`). Había que decidir cómo la máscara sabe cuál formato aplicar.

## Opciones consideradas

1. **Una sola máscara para los dos tipos** — a favor: sin lógica extra / en contra: uno de los dos documentos se vería con un formato incorrecto.
2. **La máscara detecta el tipo según los dígitos que el usuario escribe** — a favor: el usuario no tiene que elegir el tipo antes de escribir / en contra: la máscara también decidiría el tipo y cambiaría de formato mientras el usuario escribe.
3. **El usuario elige el tipo y la máscara aplica el formato de ese tipo** — a favor: cada pieza hace una sola cosa: el selector decide el tipo y la máscara solo da formato / en contra: el usuario debe elegir el tipo antes de escribir el número.

## Decisión

La máscara aplica el formato del tipo de documento que el usuario eligió.

## Por qué

En palabras de Ronald: responsabilidad única (principio de responsabilidad única).

## Consecuencias

- `useDocumentMask` recibe el tipo como entrada y devuelve el valor con formato. No decide el tipo ni valida el documento.
- El tipo de documento queda como campo obligatorio y se llena antes del número (S5).
- Si el usuario cambia el tipo con un número ya escrito, el formulario debe decidir qué hacer con ese valor; hay que definirlo en el diseño (T2) y probarlo en el E2E de T8.
