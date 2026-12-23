# 0228 — El aviso del login dice dónde y cuánto se guardan los datos

- **Fecha:** 2026-12-23
- **Estado:** aceptada
- **Decidido por:** Ronald Cadiz
- **Referencias:** `odd/tasks/publicar-demo-mvp.md` (S5, S6, L10); [0225](0225-datos-de-la-demo-en-localstorage.md)

## Contexto

El texto del ADR [0216](0216-aviso-de-demo-en-el-login.md) avisa de que otros visitantes pueden ver lo creado. Con localStorage eso deja de ser cierto.

## Opciones consideradas

1. **Con el plazo** — "Lo que crees se guarda solo en este navegador y se borra a los 7 días. No uses datos reales."; a favor: dice todo lo que el visitante necesita / en contra: hay que cambiarlo si cambia el plazo
2. **Sin el plazo** — "Lo que crees se guarda solo en este navegador y puede borrarse. No uses datos reales."; a favor: no depende del plazo / en contra: menos claro
3. **Mínimo** — "Lo que crees se guarda solo en este navegador."; a favor: más corto / en contra: no pide evitar datos reales

## Decisión

Opción 1, debajo del título "Demo con datos simulados". El diseño del aviso no cambia.

## Por qué

Ronald eligió la opción recomendada por Claude y no añadió un motivo propio. El motivo propuesto por Claude: el visitante sabe qué pasa con lo que crea.

## Consecuencias

- El plazo del aviso y el del código tienen que coincidir ([0227](0227-datos-de-la-demo-siete-dias.md)).
