# 0119 — Botón aparte para quitar la provincia y el municipio

- **Fecha:** 2026-11-30
- **Estado:** aceptada
- **Decidido por:** Ronald Cadiz
- **Referencias:** `odd/tasks/gestion-de-clientes.md` (S6, S8, L10); [0087](0087-provincia-y-municipio-con-listas-enlazadas.md); tarea de Notion "T8 Modal crear/editar cliente"

## Contexto

Provincia y municipio son opcionales. Al editar un cliente, el usuario puede querer quitar una provincia que eligió antes. La "×" que trae `USelectMenu` es un `span` dentro del botón del campo, con `tabindex="-1"`: el teclado no llega a ella.

## Opciones consideradas

1. **Una "×" junto al campo** — a favor: es lo habitual en campos de selección; sirve con ratón, toque y teclado si es un botón real / en contra: ocupa un poco de espacio al lado del campo.
2. **Un primer elemento "Sin provincia" en la lista** — a favor: funciona con teclado y lector de pantalla / en contra: una entrada más en la lista.

## Decisión

Opción 1, con la condición de que el teclado pueda llegar. Hay un botón real "Quitar provincia" (y otro "Quitar municipio") al lado de cada campo, que solo aparece cuando hay un valor y queda justo después del campo en el orden de Tab.

## Por qué

En palabras de Ronald: la opción 1, pero que se pueda llegar con el teclado.

## Consecuencias

- No se usa la propiedad `clear` de Nuxt UI, porque no es accesible con teclado.
- Quitar la provincia también vacía el municipio (ADR 0087).
