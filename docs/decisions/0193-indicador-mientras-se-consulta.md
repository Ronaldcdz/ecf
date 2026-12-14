# 0193 — El aviso "En proceso" muestra un indicador mientras se consulta

- **Fecha:** 2026-12-14
- **Estado:** aceptada
- **Decidido por:** Ronald Cadiz
- **Referencias:** `odd/tasks/estado-de-cada-e-cf.md` (S7, S9); tarea de Notion "T2 Design the invoice detail states in Claude Design"; [canvas](https://claude.ai/artifact/3g7JXRsoMDMz3JG8vZAunZ)

## Contexto

La consulta automática (ADR 0183) ocurre sin que el usuario haga nada.

## Opciones consideradas

1. **Indicador de actividad y "Consultando el estado…"** — a favor: se entiende que la pantalla está trabajando / en contra: hay una animación más que mantener.
2. **Aviso fijo, sin animación** — a favor: más tranquilo / en contra: no se distingue si todavía consulta o si ya se detuvo.

## Decisión

Opción 1. Al agotarse los intentos, el indicador se detiene y aparece "Consultar de nuevo".

## Por qué

En palabras de Ronald: "Se ve en tiempo real lo que pasa".

## Consecuencias

La animación debe respetar la preferencia de movimiento reducido del sistema.
