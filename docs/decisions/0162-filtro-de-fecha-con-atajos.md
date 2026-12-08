# 0162 — El filtro de fecha tiene atajos y un rango personalizado

- **Fecha:** 2026-12-08
- **Estado:** aceptada
- **Decidido por:** Ronald Cadiz
- **Referencias:** `odd/tasks/listado-de-facturas.md` (S7, L1); tarea de Notion "T1 Register decisions as ADRs"

## Contexto

El listado filtra por fecha de emisión. Los periodos más comunes son hoy, la semana y el mes, pero a veces hace falta un rango concreto.

## Opciones consideradas

1. **Rango desde–hasta** — a favor: cubre cualquier periodo / en contra: más clics para los casos comunes.
2. **Atajos + rango** — a favor: lo frecuente en un clic y lo demás con "Personalizado" / en contra: un poco más de interfaz.
3. **Mes y año** — a favor: coincide con la declaración mensual / en contra: no permite rangos de días ni varios meses.

## Decisión

Atajos Hoy, Esta semana, Este mes y Mes pasado, y "Personalizado" con un rango desde–hasta.

## Por qué

En palabras de Ronald: "Para ver fechas rápidas + lo que el usuario guste".

## Consecuencias

- Los atajos se convierten en un rango de fechas antes de ir a la URL y al servidor, así que el servidor solo conoce "desde" y "hasta".
- Supuesto del documento ODD: la semana empieza el lunes y las fechas usan la zona horaria America/Santo_Domingo.
