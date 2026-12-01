# 0113 — Revisión después de cada commit aprobado

- **Fecha:** 2026-11-26
- **Estado:** aceptada
- **Decidido por:** Ronald Cadiz
- **Referencias:** [0035](0035-pedir-permiso-antes-de-cada-commit.md); `odd/tasks/gestion-de-clientes.md` (L5); revisiones `review-5dd1db8825db4a4a` y `review-0872135500bb939c`

## Contexto

El repositorio tiene activada la revisión con Gentle AI. Las reglas de ODD piden evaluar cada commit con `gentle-ai review assess`, pero en las tareas T1–T3 de la historia de clientes no se hizo. El hook de cierre detectó después toda la rama (71 archivos, con la historia de login sin fusionar) y la revisión no pudo correr porque era demasiado grande (`lens_context_budget_exceeded`). Además, cuando un cambio es de riesgo medio y pequeño, la herramienta no lo revisa sola (`review_due: false`).

## Opciones consideradas

1. **Revisar solo cuando la herramienta dice que toca (riesgo alto) o cuando Ronald lo pida** — a favor: menos pasos / en contra: los cambios medianos se acumulan sin revisar.
2. **Revisar después de cada commit aprobado, aunque la herramienta diga que no toca** — a favor: cada cambio se revisa pequeño y a tiempo / en contra: un paso más después de cada commit.

## Decisión

Después de cada commit que Ronald aprueba, y antes de seguir con otra tarea, Claude corre la evaluación y la revisión de ese commit, aunque la herramienta diga que no toca. El consentimiento de la herramienta se le muestra a Ronald cada vez.

## Por qué

En palabras de Ronald: debería revisarse después de que él aprueba el commit y antes de continuar; y eligió revisar siempre.

## Consecuencias

- La base de cada revisión es el último límite revisado de la historia (la primera vez, el punto donde nace la rama de la historia), no toda la rama desde `main`.
- Las sugerencias no bloqueantes de una revisión se tratan como trabajo aparte; Ronald decide si se hacen enseguida o dentro de la siguiente tarea.
- La historia de login, que está en esta rama sin fusionar, se revisa en su propia rama o en el PR #4.
