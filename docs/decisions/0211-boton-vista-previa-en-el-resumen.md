# 0211 — El botón "Vista previa" va en el panel Resumen

- **Fecha:** 2026-12-22
- **Estado:** aceptada
- **Decidido por:** Ronald Cadiz
- **Referencias:** `odd/tasks/vista-previa-de-la-factura.md` (S4, T7); ADR 0198 (vista previa en dos lugares), ADR 0199 (modal grande)

## Contexto

Los tableros 04 y 06 muestran el modal de la vista previa, pero no el botón que lo abre en Nueva factura.

## Opciones consideradas

1. **En el panel Resumen, encima de "Emitir factura"** — queda junto a los totales y se ve antes de emitir.

Claude propuso solo esta ubicación, ya implementada; no se compararon otras.

## Decisión

Opción 1, con estilo secundario (borde, icono de ojo).

## Por qué

Ronald respondió "Sí" a la propuesta. El motivo propuesto por Claude: revisar la factura es el paso anterior a emitirla.

## Consecuencias

- El botón se desactiva si la sesión no tiene empresa activa, porque la hoja necesita los datos del emisor.
