# 0161 — El estado del e-CF se añade a la factura en esta historia

- **Fecha:** 2026-12-08
- **Estado:** aceptada
- **Decidido por:** Ronald Cadiz
- **Referencias:** `odd/tasks/listado-de-facturas.md` (S6, L1); tarea de Notion "T1 Register decisions as ADRs"; `docs/dgii/informe-tecnico-e-cf-v1.0.pdf`, p. 15

## Contexto

La historia pide filtrar por estado, pero la factura emitida todavía no guarda ninguno. La DGII define cuatro estados: "e-CF aceptado", "e-CF aceptado condicional", "e-CF rechazado" y "e-CF en proceso" (Informe Técnico e-CF v1.0, p. 15). El campo pertenecía en principio a la historia "Estado de cada e-CF".

## Opciones consideradas

1. **Añadir el estado aquí** — a favor: el criterio de la historia se cumple completo / en contra: esta historia toca el modelo de la factura emitida.
2. **Filtro de estado después** — a favor: cada historia toca solo lo suyo / en contra: un criterio de aceptación queda pendiente.

## Decisión

Esta historia añade a la factura emitida el campo estado con los cuatro valores de la DGII; el mock lo asigna y el listado lo muestra y lo filtra. La historia "Estado de cada e-CF" queda para el detalle: motivo de rechazo y cambios de estado.

## Por qué

En palabras de Ronald: "Para aprovechar que estamos en este módulo".

## Consecuencias

- El esquema de la factura emitida en `packages/shared` cambia; los datos guardados en el mock se crean de nuevo al arrancar, así que no hay migración.
- La historia "Estado de cada e-CF" parte de este campo y no lo vuelve a crear.
