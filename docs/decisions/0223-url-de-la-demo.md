# 0223 — La demo se publica en `ecf-rd.vercel.app`

- **Fecha:** 2026-12-22
- **Estado:** aceptada
- **Decidido por:** Ronald Cadiz
- **Referencias:** `odd/tasks/publicar-demo-mvp.md` (S1, Decisión 9); tarea de Notion "T1 Register decisions as ADRs (0215–0223)"

## Contexto

La URL va en el CV y en LinkedIn, y cambiarla después rompe los enlaces. La interfaz se llama "FacturaRD", pero `facturard.vercel.app` ya está ocupado.

## Opciones consideradas

1. **`facturard-demo.vercel.app`** — a favor: coincide con el nombre de la interfaz y avisa de que es una demo / en contra: más larga
2. **`ecf-rd.vercel.app`** — a favor: más corta y parecida al nombre del repo / en contra: menos clara para quien no conoce los e-CF

## Decisión

Opción 2.

## Por qué

Claude recomendó la opción 1; Ronald eligió la 2 y no indicó el motivo.

## Consecuencias

- La disponibilidad se confirma al crear el proyecto en Vercel (el 2026-12-22 respondía 404).
- La URL no dice que es una demo; lo dice el aviso del login ([0216](0216-aviso-de-demo-en-el-login.md)).
