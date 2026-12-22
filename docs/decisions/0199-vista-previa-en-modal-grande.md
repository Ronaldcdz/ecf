# 0199 — En Nueva factura, la vista previa se abre en un modal grande

- **Fecha:** 2026-12-15
- **Estado:** aceptada
- **Decidido por:** Ronald Cadiz
- **Referencias:** `odd/tasks/vista-previa-de-la-factura.md` (S4, T1); tarea de Notion "T1 Register decisions as ADRs and document the DGII source"; [0150](0150-contenido-de-los-modales-del-borrador.md)

## Contexto

Con la vista previa también antes de emitir (ADR 0198), había que decidir cómo se abre desde el formulario de Nueva factura sin perder los datos que el usuario está llenando.

## Opciones consideradas

1. **Modal grande (`UModal` a pantalla completa)** — a favor: al cerrarlo se sigue editando; sin cambio de ruta, el borrador no corre riesgo / en contra: —.
2. **Página aparte (`/facturas/nueva/vista-previa`)** — a favor: URL propia / en contra: hay que coordinarla con el autoguardado y el modal de salir (ADR 0150).
3. **Pestañas Editar / Vista previa** — a favor: sin modal ni ruta nueva / en contra: el formulario y el comprobante no se ven juntos.

## Decisión

Opción 1. Un botón "Vista previa" abre el comprobante en un `UModal` a pantalla completa con los datos actuales del formulario.

## Por qué

Ronald eligió esta opción sin añadir un motivo propio (al pedírselo respondió "Dale"). Pesaron los argumentos a favor que se le presentaron al elegir: al cerrarlo se sigue editando, no cambia la ruta y el borrador no corre riesgo.

## Consecuencias

- El modal se arma con los datos del formulario y el cálculo de totales de `packages/shared` (ADR 0138), no con una respuesta de la API.
