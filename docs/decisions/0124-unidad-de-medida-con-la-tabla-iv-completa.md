# 0124 — Unidad de medida con la Tabla IV completa

- **Fecha:** 2026-12-03
- **Estado:** aceptada
- **Decidido por:** Ronald Cadiz
- **Referencias:** `odd/tasks/gestion-de-servicios.md` (S8, L1); `docs/dgii/formato-e-cf-v1.0.pdf` p. 36 (campo 12 `<UnidadMedida>`) y pp. 85–87 (Tabla IV); tarea de Notion "T1 Register decisions as ADRs"

## Contexto

La unidad de medida es opcional (ADR 0121) y la DGII la valida contra la Tabla IV, con unas 60 unidades (barril, caja, día, hora, kilogramo, libra, unidad…). Muchas no tienen sentido para servicios.

## Opciones consideradas

1. **La Tabla IV completa en un desplegable con búsqueda** — a favor: igual que la DGII, sin elegir qué unidades sobran / en contra: una lista larga.
2. **Solo una lista corta para servicios** — a favor: más rápida de recorrer / en contra: hay que decidir qué entra y cambiarla si falta una.
3. **Tabla completa con favoritas arriba** — a favor: rápida y completa / en contra: hay que decidir y mantener las favoritas.

## Decisión

Se ofrece la Tabla IV completa, en un desplegable con búsqueda.

## Por qué

En palabras de Ronald: para que sean igual que en la DGII.

## Consecuencias

- La Tabla IV vive en `packages/shared`, citando pp. 85–87, como la Tabla III de provincias (ADR 0087).
- Si la DGII agrega unidades (lo hizo en las actualizaciones del formato), se actualiza esa lista.
