# 0229 — Optimizar el rendimiento en móvil antes de publicar la demo

- **Fecha:** 2026-12-23
- **Estado:** aceptada
- **Decidido por:** Ronald Cadiz
- **Referencias:** `odd/tasks/publicar-demo-mvp.md` (S8, T14); ADR 0218; tarea de Notion "T14 Optimize the mobile performance of Facturas and Nueva factura"

## Contexto

El ADR 0218 fija 90 o más en Lighthouse y dice que Ronald decide con los datos si el móvil no llega. Mediana de tres mediciones en la vista previa de Vercel (`f4c2517`):

| Pantalla | Rendimiento en móvil | Rendimiento en escritorio |
|---|---|---|
| Login | 96 | 100 |
| Facturas | 66 | 97 |
| Nueva factura | 76 | 96 |

Accesibilidad y buenas prácticas dan 100 en las tres. La versión publicada, anterior a localStorage, saca 67 y 77 en móvil: la lentitud ya existía. Un primer prototipo (no montar la tabla oculta y activar el formulario por partes) parecía no mejorar el resultado.

**Corrección (2026-12-23):** esa comparación no era fiable, porque el equipo iba más lento al medir el prototipo. Ronald decidió con ese dato delante. Medido después alternando las versiones, sí hay una mejora, pero pequeña (ver Resultado).

## Opciones consideradas

1. **Publicar así y ajustar la meta** — a favor: la demo sale ya / en contra: dos pantallas quedan por debajo de 90 en móvil hasta la Fase 3
2. **Dedicar una tarea a optimizar antes de publicar** — a favor: mantiene la meta / en contra: retrasa la demo y no asegura llegar a 90
3. **Publicar así y optimizar justo después** — a favor: mantiene la meta sin retrasar la demo / en contra: se publica con dos pantallas lentas en móvil

## Decisión

Opción 2: se optimizan Facturas y Nueva factura en una tarea propia (T14) antes de publicar.

## Por qué

Ronald eligió esta opción en lugar de la recomendada por Claude (la 1) y no añadió un motivo.

## Consecuencias

- La T7 se cierra con una medición nueva, después de la T14.
- Si tras la T14 el móvil sigue por debajo de 90, Ronald vuelve a decidir con los datos.

## Resultado de la T14

Medianas de cinco rondas alternadas en local, solo móvil. Las notas locales salen más bajas que en Vercel.

| Cambio | Antes | Después | Estado |
|---|---|---|---|
| Facturas: no construir en el teléfono la tabla ni la paginación ocultas, y barras de carga ligeras | 57 y 61 (dos series) | 62 y 62 | se queda |
| Nueva factura: activar por partes las secciones y los modales | 74 y 76 (dos series) | 78 y 78 | retirado |

- El cambio de Nueva factura se retiró porque perdía toques: pulsar "Crédito" antes de que la sección se activara no hacía nada. Lo detectó `nueva-encabezado.spec.ts` (6 de 6 repeticiones fallan).
- Facturas no puede llegar a 90 con estos retoques: sus datos están en el navegador (ADR 0225), el servidor no puede enviar la lista dibujada y Lighthouse calcula el contenido principal en 4,9 s. Con ese valor, el máximo ronda los 82 puntos (estimado).
- En Vercel la nota de Facturas en móvil no cambió: 63 antes y después (mediana de cinco). El tiempo bloqueado bajó de 1.230 a 940 ms. Ver [`docs/lighthouse.md`](../lighthouse.md).
