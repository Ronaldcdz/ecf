# 0150 — Contenido de los modales de salida y de recuperar borrador

- **Fecha:** 2026-12-04
- **Estado:** aceptada
- **Decidido por:** Ronald Cadiz
- **Referencias:** `odd/tasks/crear-factura-31-32.md` (S12, S13, T2); tarea de Notion "T2 Update the Nueva factura design and design the emitted invoice and draft modals"; [canvas](https://claude.ai/artifact/3g7JXRsoMDMz3JG8vZAunZ) versión 119; [0146](0146-borrador-autoguardado.md); [0148](0148-preguntar-antes-de-recuperar-el-borrador.md)

## Contexto

Los ADRs 0146 y 0148 fijaron qué opciones ofrecen los modales, pero no su texto, cuál es la acción principal ni qué datos del borrador se muestran.

## Opciones consideradas

1. **Propuesta del diseño** — salir: "¿Salir sin emitir la factura?", con "Descartar borrador" (en rojo, sin borde), "Seguir editando" y "Salir y conservar borrador" como botón principal. Recuperar: "Tienes una factura sin emitir", con un resumen (cuándo se guardó, tipo y cliente, líneas y total) y los botones "Empezar una nueva" y "Continuar borrador" (principal) / a favor: la acción principal nunca pierde datos y el resumen permite reconocer el borrador / en contra: más texto en los modales.
2. **Descartar como acción principal al salir** — a favor: deja limpio el navegador / en contra: un Enter o un clic rápido borra el trabajo.

## Decisión

Opción 1.

## Por qué

Ronald aprobó la propuesta del diseño sin cambios ("Aprobado"). La propuesta busca que la acción más visible nunca borre datos, y que el usuario sepa qué borrador está recuperando antes de decidir.

## Consecuencias

- El borrador guarda la fecha y hora en que se guardó, además de los datos del formulario, para mostrarlas en el resumen.
- Los modales usan `UModal` de Nuxt UI, que se adapta al móvil; no hay tableros móviles de estas pantallas.
