# 0155 — Apagar "Aplicar descuentos" borra los descuentos escritos

- **Fecha:** 2026-12-04
- **Estado:** aceptada
- **Decidido por:** Ronald Cadiz
- **Referencias:** `odd/tasks/crear-factura-31-32.md` (S4, L12); tarea de Notion "T8 Lines editor and totals panel"; [0056](0056-descuento-por-linea-con-interruptor.md)

## Contexto

El ADR 0056 puso el descuento por línea detrás de un interruptor "Aplicar descuentos" y dejó abierta una pregunta: qué pasa con los descuentos ya escritos si el usuario apaga el interruptor.

## Opciones consideradas

1. **Se borran** — a favor: lo que se ve es lo que se emite / en contra: si lo apagó por error, pierde lo escrito.
2. **Se guardan sin aplicarse** — a favor: no se pierde nada / en contra: hay datos guardados que no se ven.
3. **Pedir confirmación** — a favor: el usuario decide / en contra: un paso más y un modal nuevo que habría que diseñar.

## Decisión

Al apagar "Aplicar descuentos", el descuento de cada línea se borra y los totales se recalculan sin descuentos.

## Por qué

En palabras de Ronald: "Porque es la lógica que quiero que tenga mi app."

## Consecuencias

- Cierra la pregunta abierta del ADR 0056.
- Volver a encender el interruptor muestra la columna vacía.
