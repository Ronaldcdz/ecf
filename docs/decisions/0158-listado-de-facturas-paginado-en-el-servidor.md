# 0158 — El listado de facturas se filtra y pagina en el servidor

- **Fecha:** 2026-12-08
- **Estado:** aceptada
- **Decidido por:** Ronald Cadiz
- **Referencias:** `odd/tasks/listado-de-facturas.md` (S4, L1); tarea de Notion "T1 Register decisions as ADRs"

## Contexto

Clientes y Servicios piden la lista completa y la buscan en el navegador. Las facturas crecen sin límite: cada mes hay más y una factura emitida no se borra. El contrato del listado lo tendrá que cumplir también la API real de la Fase 3.

## Opciones consideradas

1. **En el servidor** — a favor: la respuesta trae solo una página y el total, y escala con miles de facturas; la API real hará lo mismo con SQL / en contra: cada cambio de filtro es una petición.
2. **En el navegador** — a favor: simple y filtrado instantáneo, igual que Clientes y Servicios / en contra: la respuesta crece sin límite y la Fase 3 tendría que cambiar el contrato.

## Decisión

La página manda los filtros y la página como parámetros de query; el servidor responde una página, el total filtrado y el total sin filtros. Los esquemas de la query y de la respuesta viven en `packages/shared`.

## Por qué

En palabras de Ronald: "Es lo más adecuado según las buenas prácticas en el backend".

## Consecuencias

- El mock de `GET /api/facturas` tiene que filtrar, ordenar y paginar como lo hará la API real.
- Cada cambio de filtro o de página hace una petición; el composable cancela la anterior para que una respuesta vieja no pise a la nueva.
