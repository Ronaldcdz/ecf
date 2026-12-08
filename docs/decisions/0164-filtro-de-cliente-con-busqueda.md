# 0164 — El filtro de cliente es un selector con búsqueda

- **Fecha:** 2026-12-08
- **Estado:** aceptada
- **Decidido por:** Ronald Cadiz
- **Referencias:** `odd/tasks/listado-de-facturas.md` (S8, L1, L2); tarea de Notion "T1 Register decisions as ADRs"

## Contexto

El listado filtra por cliente. "Crear factura" ya elige al cliente con un selector en el que se escribe para buscar.

## Opciones consideradas

1. **Elegir un cliente** — a favor: preciso, filtra por el id exacto / en contra: un solo cliente a la vez y hay que cargar la lista de clientes.
2. **Texto libre** — a favor: rápido de escribir / en contra: el servidor compara nombre o RNC y puede devolver facturas de varios clientes con nombres parecidos.

Al dar su razón, Ronald mencionó añadir "que se pueda escribir en el dropdown" más adelante. Se aclaró la diferencia entre un selector con búsqueda desde ahora (USelectMenu) y un desplegable simple con la búsqueda para después (USelect), y eligió el selector con búsqueda desde ahora.

## Decisión

Un selector con búsqueda (USelectMenu) sobre la lista de clientes, como en "Crear factura"; filtra por el id del cliente.

## Por qué

En palabras de Ronald: "Sencillo".

## Consecuencias

- La página del listado carga los clientes con el composable público `useClientes` (ADR 0153), sin importar archivos internos de la layer de clientes.
- Solo se filtra por un cliente a la vez.
