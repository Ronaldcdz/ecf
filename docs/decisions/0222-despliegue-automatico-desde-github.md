# 0222 — Vercel publica automáticamente desde GitHub

- **Fecha:** 2026-12-22
- **Estado:** aceptada
- **Decidido por:** Ronald Cadiz
- **Referencias:** `odd/tasks/publicar-demo-mvp.md` (S1, Decisión 8); `CLAUDE.md` (Despliegue previsto); tarea de Notion "T1 Register decisions as ADRs (0215–0223)"

## Contexto

Vercel ya estaba previsto para `apps/web`. Faltaba decidir cómo llega cada versión a la demo.

## Opciones consideradas

1. **Automático desde GitHub** — a favor: la demo siempre está al día y cada PR tiene una URL de prueba / en contra: fusionar a `main` equivale a publicar
2. **Automático solo para los PR; producción a mano** — a favor: fusionar no publica / en contra: hay que promover cada versión
3. **Todo a mano con la CLI de Vercel** — a favor: control total / en contra: la demo se queda atrás si nadie la publica

## Decisión

Opción 1.

## Por qué

Ronald eligió la opción recomendada por Claude y no añadió un motivo propio. El motivo propuesto por Claude: cada cambio se puede comprobar en una URL de prueba antes de tocar la demo pública.

## Consecuencias

- Fusionar a `main` sigue necesitando el permiso de Ronald, y ahora también publica.
- Ronald conecta el repo en Vercel una vez, con `apps/web` como carpeta raíz.
- Esa primera conexión publica `main` tal como está; la URL no se comparte hasta cerrar la historia.
