# 0146 — Borrador autoguardado; el modal de salida decide si se conserva

- **Fecha:** 2026-12-04
- **Estado:** aceptada
- **Decidido por:** Ronald Cadiz
- **Referencias:** `odd/tasks/crear-factura-31-32.md` (S12, L2 decisión 10); tarea de Notion "T1 Register decisions as ADRs" (historia "Crear factura 31/32 con líneas, ITBIS y totales"); [0145](0145-confirmacion-y-borrador-al-salir.md)

## Contexto

Con confirmación y borrador a la vez (ADR 0145), había que decidir cómo trabajan juntos.

## Opciones consideradas

1. **Autoguardado; el modal descarta** — a favor: nada se pierde nunca, ni si el navegador se cierra / en contra: puede quedar un borrador viejo.
2. **Solo se guarda desde el modal** — a favor: solo hay borrador si el usuario lo pide / en contra: si el navegador se cierra o falla, el trabajo se pierde.

## Decisión

El borrador se guarda solo mientras el usuario escribe. Al salir con cambios, un modal ofrece "Salir y conservar borrador", "Descartar borrador" o "Seguir editando". Al cerrar la pestaña no hay aviso: el borrador ya está guardado.

## Por qué

En palabras de Ronald: "Por si se cierra la página o pasa algo, por si acaso."

## Consecuencias

- El borrador viejo se maneja al volver a la página (ADR [0148](0148-preguntar-antes-de-recuperar-el-borrador.md)).
- Emitir la factura borra el borrador.
