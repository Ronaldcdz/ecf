# 0171 — El listado distingue "sin facturas" de "sin resultados"

- **Fecha:** 2026-12-08
- **Estado:** aceptada
- **Decidido por:** Ronald Cadiz
- **Referencias:** `odd/tasks/listado-de-facturas.md` (S13, L1); tarea de Notion "T1 Register decisions as ADRs"

## Contexto

La lista puede estar vacía porque todavía no hay facturas o porque los filtros no encuentran ninguna.

## Opciones consideradas

1. **Dos mensajes distintos** — a favor: el usuario sabe qué pasó / en contra: el servidor devuelve un dato más (el total sin filtros).
2. **Un solo mensaje** — a favor: sin dato extra / en contra: mismo texto para dos situaciones diferentes.

## Decisión

Sin facturas: "Aún no tienes facturas" con "Nueva factura". Sin resultados: "Ninguna factura coincide con los filtros" con "Limpiar filtros". El servidor devuelve el total sin filtros para distinguirlos.

## Por qué

En palabras de Ronald: "Para que se distinga qué pasó en cada caso".

## Consecuencias

- La respuesta del listado lleva el total sin filtros además del total filtrado (ADR 0158).
- Carga y error siguen el patrón de Clientes y Servicios: esqueletos y una alerta con "Reintentar".
