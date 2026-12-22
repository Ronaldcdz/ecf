# 0217 — GitHub Actions corre las E2E de Chromium en cada PR

- **Fecha:** 2026-12-22
- **Estado:** aceptada
- **Decidido por:** Ronald Cadiz
- **Referencias:** `odd/tasks/publicar-demo-mvp.md` (S7, Decisión 3); `CLAUDE.md` (Calidad); [0061](0061-e2e-en-tres-navegadores.md); [0062](0062-e2e-contra-servidor-de-desarrollo.md); [0213](0213-limite-de-60-s-en-e2e-de-firefox.md); tarea de Notion "T1 Register decisions as ADRs (0215–0223)"

## Contexto

`CLAUDE.md` ya fija lint, typecheck y test en cada push. Faltaba decidir si el CI corre también Playwright. Las E2E van contra el servidor de desarrollo, algunos tests de Firefox tardan casi 50 segundos y WebKit necesita una imagen de Docker de 3.68 GB.

## Opciones consideradas

1. **Chromium en cada PR** — a favor: comprueba los flujos antes de fusionar sin frenar cada push / en contra: un fallo exclusivo de Firefox o WebKit no lo detecta el CI
2. **Los tres navegadores en cada PR** — a favor: la mayor cobertura / en contra: más lento y más expuesto a fallos por tiempo
3. **Ninguna E2E en el CI** — a favor: el CI más rápido / en contra: los flujos solo se comprueban en la máquina de Ronald

## Decisión

Opción 1.

## Por qué

Ronald eligió la opción recomendada por Claude y no añadió un motivo propio. El motivo propuesto por Claude: cubre los flujos completos antes de fusionar con un coste de tiempo razonable.

## Consecuencias

- Firefox y WebKit siguen corriendo en local.
- Las E2E no corren en los push sin PR.
