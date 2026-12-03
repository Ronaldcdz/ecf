# 0116 — Retraso de 600 ms en las tres rutas de clientes

- **Fecha:** 2026-11-30
- **Estado:** aceptada
- **Decidido por:** Ronald Cadiz
- **Referencias:** `odd/tasks/gestion-de-clientes.md` (S3, S12, L7); [0078](0078-ruta-simulada-con-retraso-de-600-ms.md), [0106](0106-carga-de-la-lista-con-skeleton.md); tarea de Notion "T5 Mock routes /api/clientes + 20 seed clients + duplicate check + tests"

## Contexto

El ADR 0078 puso un retraso de 600 ms solo en la ruta simulada de login, para que se vea el estado de carga. La lista de clientes muestra un skeleton mientras carga (ADR 0106) y el E2E de T7 debe ver que aparece y desaparece. Con rutas que responden al instante, ese estado casi no se ve. Había que decidir si las rutas de clientes también esperan.

## Opciones consideradas

1. **600 ms en las tres rutas (listar, crear y editar)** — a favor: el skeleton y los estados de envío del formulario se ven, y todo el mock se comporta igual que el login / en contra: guardar un cliente tarda 600 ms también en las pruebas.
2. **600 ms solo al listar** — a favor: el skeleton se ve y guardar es inmediato / en contra: el botón de guardar casi no muestra su estado de carga.
3. **Sin retraso** — a favor: pruebas más rápidas / en contra: el skeleton y el estado de carga casi no se ven.

## Decisión

Las rutas `GET`, `POST` y `PUT` de `/api/clientes` esperan 600 ms antes de responder.

## Por qué

En palabras de Ronald: para hacerlo más realista.

## Consecuencias

- El retraso vive solo en las rutas mock (`clientes-delay.ts`) y desaparece cuando se conecte la API real.
- Los tests de las reglas (`clientes-store`) no esperan: el retraso está fuera del almacén.
- Los E2E de T7 y T8 deben esperar al menos 600 ms por cada llamada.
