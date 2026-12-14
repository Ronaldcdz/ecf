# 0192 — El badge de estado va en la cabecera del detalle, junto al e-NCF

- **Fecha:** 2026-12-14
- **Estado:** aceptada
- **Decidido por:** Ronald Cadiz
- **Referencias:** `odd/tasks/estado-de-cada-e-cf.md` (S1, S9); tarea de Notion "T2 Design the invoice detail states in Claude Design"; [canvas](https://claude.ai/artifact/3g7JXRsoMDMz3JG8vZAunZ)

## Contexto

El listado ya tenía el badge de estado (ADR 0176); faltaba decidir dónde va en el detalle.

## Opciones consideradas

1. **En la cabecera, junto al e-NCF** — a favor: se ve de inmediato, pegado al número del comprobante / en contra: repite lo que ya dice el aviso (ADR 0189).
2. **Dentro de "Datos del comprobante"** — a favor: cabecera más limpia / en contra: el badge pasa desapercibido.

## Decisión

Opción 1.

## Por qué

En palabras de Ronald: "Más visible a primera vista".

## Consecuencias

La cabecera muestra el e-NCF y el badge; en móvil, el badge queda debajo del e-NCF.
