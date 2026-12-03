# 0133 — Campo de precio con RD$ y aviso de que el ITBIS se suma al facturar

- **Fecha:** 2026-12-03
- **Estado:** aceptada
- **Decidido por:** Ronald Cadiz
- **Referencias:** `odd/tasks/gestion-de-servicios.md` (T2, L3); canvas de Claude Design "FacturaRD — Layout" (https://claude.ai/artifact/3g7JXRsoMDMz3JG8vZAunZ), versión 108; [0122](0122-precio-del-servicio-sin-itbis.md), [0129](0129-precio-desde-cero-con-dos-decimales.md); tarea de Notion "T2 Design the service list and the create/edit modal in Claude Design"

## Contexto

El precio se guarda sin ITBIS (ADR 0122), con hasta 2 decimales (ADR 0129). El usuario tiene que saber, al escribirlo, que no debe incluir el impuesto.

## Opciones consideradas

1. **"RD$" delante, número alineado a la derecha y la ayuda "El ITBIS se suma al facturar."; la etiqueta y la columna dicen "Precio sin ITBIS"** — a favor: el usuario ve la regla donde escribe y donde lee / en contra: una etiqueta más larga.
2. **Solo "Precio"** — a favor: más corto / en contra: el usuario puede escribir el precio con ITBIS incluido y cobrar de más.

## Decisión

Opción 1. El error de decimales dice "Usa como máximo 2 decimales.".

## Por qué

Ronald aprobó la propuesta del diseño sin cambios ("Aprovado"). La propuesta busca que nadie escriba el precio con el ITBIS ya incluido.

## Consecuencias

- Los montos van alineados a la derecha con cifras del mismo ancho (`tabular-nums`), así comas y decimales quedan en columna.
