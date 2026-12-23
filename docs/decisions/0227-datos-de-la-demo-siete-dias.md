# 0227 — Los datos de la demo duran 7 días

- **Fecha:** 2026-12-23
- **Estado:** aceptada
- **Decidido por:** Ronald Cadiz
- **Referencias:** `odd/tasks/publicar-demo-mvp.md` (S5, S6, L10); [0225](0225-datos-de-la-demo-en-localstorage.md)

## Contexto

Las facturas de ejemplo tienen fechas relativas al día en que se crean. Si se guardan sin límite, quien vuelva más tarde las ve con fechas viejas.

## Opciones consideradas

1. **7 días y se reinician** — a favor: quien vuelve pronto conserva sus facturas y quien vuelve tarde ve fechas actuales / en contra: lo creado se borra pasado el plazo
2. **Hasta cerrar sesión** — a favor: cada entrada empieza limpia / en contra: salir y volver a entrar borra las facturas
3. **Sin límite** — a favor: nunca se pierden / en contra: los ejemplos quedan con fechas viejas

## Decisión

Opción 1. El plazo cuenta desde que se crean los datos en ese navegador.

## Por qué

Ronald eligió la opción recomendada por Claude y no añadió un motivo propio. El motivo propuesto por Claude: equilibra conservar lo creado y mostrar una demo al día.

## Consecuencias

- Cerrar sesión no borra los datos de la demo.
- Los datos dañados o con otro formato también se reinician.
