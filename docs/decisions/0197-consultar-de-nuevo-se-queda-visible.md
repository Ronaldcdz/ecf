# 0197 — "Consultar de nuevo" se queda visible mientras consulta

- **Fecha:** 2026-12-14
- **Estado:** aceptada
- **Decidido por:** Ronald Cadiz
- **Referencias:** `odd/tasks/estado-de-cada-e-cf.md` (S7); tarea de Notion "T6 Detail page: badge, alert, reasons, retry button + E2E"; [0193](0193-indicador-mientras-se-consulta.md); [0195](0195-consultar-de-nuevo-hace-una-sola-consulta.md)

## Contexto

La verificación de T6 mostró que, al pulsar "Consultar de nuevo" con el teclado, el botón desaparecía mientras consultaba y probablemente se perdía el foco. El proyecto exige navegación por teclado.

## Opciones consideradas

1. **Como en el diseño (desaparece)** — a favor: fiel a lo aprobado / en contra: se pierde el foco.
2. **Se queda visible, cargando** — a favor: conserva el foco / en contra: cambia un poco el diseño.
3. **Desaparece y el foco pasa al aviso** — a favor: se ve como el diseño / en contra: código que mueve el foco a mano.

## Decisión

Opción 2. El botón muestra un indicador y no admite otro clic mientras consulta. Usa `aria-disabled` y no `disabled`, porque un botón deshabilitado también pierde el foco.

## Por qué

En palabras de Ronald: "Para mantener el UX".

## Consecuencias

Si la respuesta ya no es "En proceso", el botón desaparece con el aviso. El tablero de Claude Design no muestra este momento.
