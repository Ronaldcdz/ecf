# 0144 — Las líneas marcadas se guardan en el catálogo al emitir, en la misma petición

- **Fecha:** 2026-12-04
- **Estado:** aceptada
- **Decidido por:** Ronald Cadiz
- **Referencias:** `odd/tasks/crear-factura-31-32.md` (S11, L2 decisión 8); tarea de Notion "T1 Register decisions as ADRs" (historia "Crear factura 31/32 con líneas, ITBIS y totales"); [0048](0048-lineas-del-catalogo-o-texto-libre.md)

## Contexto

Una línea escrita a mano puede marcarse como "guardar en el catálogo" (ADR 0048). Había que decidir cuándo se crea ese servicio.

## Opciones consideradas

1. **Al emitir la factura** — a favor: el catálogo no se llena con servicios de facturas abandonadas / en contra: emitir hace dos cosas, y hay que evitar que una falle y la otra no.
2. **Al instante, con un botón** — a favor: cada acción es independiente y su error se ve en el acto / en contra: si no se emite la factura, el servicio queda creado igual.

## Decisión

La opción es una casilla en la línea. Los servicios marcados se crean solo cuando la factura se emite, en la misma petición: `POST /api/facturas` lleva una marca `saveToCatalog` en cada línea, y el mock crea los servicios y la factura juntos.

## Por qué

En palabras de Ronald: "Así el backend puede guardar todo en una sola transacción."

## Consecuencias

- Se guarda todo o nada (atomicidad). Si el navegador hiciera dos llamadas, ninguna transacción podría abarcarlas.
- En la Fase 3, la API crea los servicios y la factura dentro de una transacción de PostgreSQL.
- El esquema de la línea en `packages/shared` tiene el campo opcional `saveToCatalog`.
