# 0172 — Una factura recién emitida queda "en proceso"

- **Fecha:** 2026-12-08
- **Estado:** aceptada
- **Decidido por:** Ronald Cadiz
- **Referencias:** `odd/tasks/listado-de-facturas.md` (S6, L1); tarea de Notion "T1 Register decisions as ADRs"; [0161](0161-estado-del-e-cf-en-el-listado.md); `docs/dgii/informe-tecnico-e-cf-v1.0.pdf`, p. 15

## Contexto

Con el campo estado (ADR 0161), el mock tiene que dar un estado a cada factura que se emite. En la realidad la factura va a la DGII y queda "e-CF en proceso" hasta su respuesta.

## Opciones consideradas

1. **Siempre "en proceso"** — a favor: refleja el flujo de la DGII / en contra: las facturas nuevas no muestran otros estados.
2. **Estado simulado al emitir** — a favor: variedad en la demo / en contra: sería una regla inventada, no de la DGII.
3. **"Aceptado" directo** — a favor: demo limpia / en contra: no refleja el flujo real.

## Decisión

Toda factura nueva queda "en proceso". Las facturas semilla traen los cuatro estados para probar el filtro.

## Por qué

En palabras de Ronald: "Al igual que en la DGII".

## Consecuencias

- Pasar de "en proceso" a "aceptado" o "rechazado" queda para la historia "Estado de cada e-CF".
