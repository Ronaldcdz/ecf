# 0195 — "Consultar de nuevo" hace una sola consulta

- **Fecha:** 2026-12-14
- **Estado:** aceptada
- **Decidido por:** Ronald Cadiz
- **Referencias:** `odd/tasks/estado-de-cada-e-cf.md` (S7); tarea de Notion "T5 Status polling composable + tests"; [0184](0184-esperas-crecientes-de-la-consulta.md)

## Contexto

Cuando se agotan las consultas automáticas, la factura sigue "En proceso" y se ofrece el botón "Consultar de nuevo". Faltaba decidir qué hace.

## Opciones consideradas

1. **Repetir el ciclo** de 2, 4, 8 y 16 s — a favor: un solo comportamiento / en contra: espera 2 s tras pulsar.
2. **Una sola consulta, al instante** — a favor: responde enseguida y carga menos el servidor / en contra: puede haber que pulsar varias veces.
3. **Consulta al instante y luego el ciclo** — a favor: responde enseguida y sigue solo / en contra: una petición más por vuelta.

## Decisión

Opción 2. Si sigue "En proceso", vuelve a mostrarse el botón.

## Por qué

En palabras de Ronald: "para no sobrecargar al servidor".

## Consecuencias

Si esa única consulta falla, se muestra el aviso de error, porque es también el último intento (ADR 0191).
