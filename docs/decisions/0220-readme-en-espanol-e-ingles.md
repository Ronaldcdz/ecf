# 0220 — README en español, con una versión en inglés

- **Fecha:** 2026-12-22
- **Estado:** aceptada
- **Decidido por:** Ronald Cadiz
- **Referencias:** `odd/tasks/publicar-demo-mvp.md` (S9, Decisión 6); tarea de Notion "T1 Register decisions as ADRs (0215–0223)"

## Contexto

El README es lo primero que ve un reclutador. Los `docs/` y los ADR están en español; el código, los commits y los PR, en inglés.

## Opciones consideradas

1. **Inglés, con versión en español enlazada** — a favor: mayor alcance / en contra: hay que mantener dos textos
2. **Solo español** — a favor: coherente con `docs/` y con el dominio de la DGII / en contra: menos útil para puestos en inglés
3. **Solo inglés** — a favor: un solo texto / en contra: los ADR enlazados siguen en español
4. **Español, con versión en inglés enlazada (propuesta de Ronald)** — a favor: coherente con `docs/` y también útil para puestos en inglés / en contra: hay que mantener dos textos

## Decisión

Opción 4. En palabras de Ronald: "Español con una versión en inglés". `README.md` va en español y `README.en.md` en inglés, enlazados entre sí.

## Por qué

Claude recomendó el inglés como principal; Ronald eligió el español y no indicó el motivo.

## Consecuencias

- GitHub muestra el español al abrir el repo.
- Cada cambio del README se hace en los dos archivos.
