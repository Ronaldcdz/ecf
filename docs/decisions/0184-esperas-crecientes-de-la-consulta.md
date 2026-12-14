# 0184 — La consulta usa esperas crecientes: 2, 4, 8 y 16 segundos

- **Fecha:** 2026-12-14
- **Estado:** aceptada
- **Decidido por:** Ronald Cadiz
- **Referencias:** `odd/tasks/estado-de-cada-e-cf.md` (S7); tarea de Notion "T1 Register decisions as ADRs and document the DGII source"

## Contexto

La consulta automática (ADR 0183) necesita un ritmo y un límite.

## Opciones consideradas

1. **Cada 3 s, 5 veces** — a favor: ritmo fácil de entender / en contra: espera solo 15 s en total.
2. **2, 4, 8 y 16 s** — a favor: responde rápido al principio e insiste menos cuando tarda / en contra: son 30 s como máximo.
3. **Cada 5 s, 12 veces** — a favor: espera un minuto / en contra: más peticiones.

## Decisión

Opción 2. Al agotarse, la pantalla dice que sigue en proceso y ofrece "Consultar de nuevo".

## Por qué

En palabras de Ronald: "Para no sobrecargar al servidor con tantas peticiones seguidas".

## Consecuencias

Si la DGII tarda más de 30 s, el usuario tiene que pulsar el botón.
