# 0230 — Lighthouse: la meta de 90 en móvil queda solo para el login

- **Fecha:** 2026-12-23
- **Estado:** aceptada
- **Decidido por:** Ronald Cadiz
- **Referencias:** `odd/tasks/publicar-demo-mvp.md` (S8, T7, T14); ADR 0218, 0225 y 0229

## Contexto

El ADR 0218 pide 90 o más en móvil y escritorio en tres pantallas. En Vercel, antes de la T14, Facturas sacaba 66 y Nueva factura 76 en móvil. La T14 mejoró Facturas entre 1 y 5 puntos en local y no dejó cambios en Nueva factura (ADR 0229). Con los datos en el navegador, el máximo de Facturas en móvil se estima en unos 82.

## Opciones consideradas

1. **Publicar y ajustar la meta** — a favor: la demo sale ya, con las notas reales documentadas / en contra: dos pantallas quedan por debajo de 90 en móvil
2. **Publicar y dejar una tarea pendiente** — a favor: mantiene la meta / en contra: Facturas no puede cumplirla hasta la Fase 3
3. **Seguir optimizando antes de publicar** — a favor: Nueva factura podría mejorar / en contra: retrasa la demo, puede cambiar su aspecto, no asegura el 90 y no ayuda a Facturas

## Decisión

Opción 1. En rendimiento, 90 o más para el login en móvil y para las tres pantallas en escritorio. Accesibilidad, buenas prácticas y SEO mantienen 90 o más en las tres pantallas, en móvil y escritorio.

## Por qué

Ronald eligió la opción recomendada por Claude y no añadió un motivo propio. El motivo propuesto por Claude: lo que falta depende de dónde viven los datos, y eso cambia en la Fase 3.

## Consecuencias

- El rendimiento en móvil de Facturas y Nueva factura se mide y se publica con su nota real.
- En la Fase 3, cuando el servidor pueda enviar la lista ya dibujada, se vuelve a medir.
