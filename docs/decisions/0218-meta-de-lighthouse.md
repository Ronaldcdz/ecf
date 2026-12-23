# 0218 — Lighthouse: 90 o más en tres pantallas, en móvil y escritorio

- **Fecha:** 2026-12-22
- **Estado:** aceptada; la meta de rendimiento en móvil fue sustituida por [0230](0230-meta-de-lighthouse-ajustada.md)
- **Decidido por:** Ronald Cadiz
- **Referencias:** `odd/tasks/publicar-demo-mvp.md` (S8, Decisión 4); tarea de Notion "T1 Register decisions as ADRs (0215–0223)"

## Contexto

La historia pide "Lighthouse en verde", sin decir en qué páginas ni con qué puntuación. En Lighthouse, el verde empieza en 90. Al decidir no había ninguna medición.

## Opciones consideradas

1. **90 o más en móvil y escritorio, en tres pantallas** — a favor: cubre la entrada y las pantallas con datos / en contra: el rendimiento móvil puede costar, porque simula un teléfono y una red lentos
2. **90 o más solo en escritorio, en tres pantallas** — a favor: más fácil de cumplir / en contra: no dice nada del uso en teléfono
3. **90 o más solo en el login** — a favor: lo más rápido / en contra: no mide las pantallas con datos
4. **Las tres pantallas, automático en el CI** — a favor: avisa si algo empeora / en contra: fallos falsos, porque el rendimiento varía entre ejecuciones

## Decisión

Opción 1: 90 o más en las cuatro categorías (rendimiento, accesibilidad, buenas prácticas y SEO) para login, listado de facturas y nueva factura. Se mide a mano sobre la URL publicada y se guarda el informe.

## Por qué

Ronald eligió la opción recomendada por Claude y no añadió un motivo propio. El motivo propuesto por Claude: son la entrada y las pantallas que verá quien pruebe la demo.

## Consecuencias

- Si el rendimiento móvil no llega a 90, Ronald decide con los datos si se optimiza o se baja la meta.
- El SEO solo cuenta en producción: Vercel marca las URL de prueba para que los buscadores no las indexen.
