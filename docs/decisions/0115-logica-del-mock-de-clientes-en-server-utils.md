# 0115 — La lógica del mock de clientes vive en `server/utils`

- **Fecha:** 2026-11-30
- **Estado:** sustituida por [0226](0226-carpeta-demo-en-web.md)
- **Decidido por:** Ronald Cadiz
- **Referencias:** `odd/tasks/gestion-de-clientes.md` (S12, S13, L7); [0098](0098-mock-en-memoria-con-clientes-de-ejemplo.md); tarea de Notion "T5 Mock routes /api/clientes + 20 seed clients + duplicate check + tests"

## Contexto

Las rutas mock de `/api/clientes` deben ser archivos finos, y las reglas (la lista en memoria, la comprobación de duplicados, los clientes de ejemplo) deben poder probarse con Vitest sin levantar el servidor, como se hizo con `loginAttempt`. Había que decidir en qué carpeta vive ese archivo de lógica. El mock de login lo puso en `layers/auth/shared/utils/` porque la app también usa ese archivo (el botón de demostración).

## Opciones consideradas

1. **`apps/web/server/utils/clientes-store.ts`** — a favor: está junto a las rutas, solo lo ve el servidor y no hace falta crear la layer `clientes` todavía / en contra: la lógica del mock queda fuera de la layer de la funcionalidad.
2. **`apps/web/layers/clientes/shared/utils/clientes-store.ts`** — a favor: sigue el patrón del mock de login y queda dentro de la layer de la funcionalidad / en contra: obliga a crear la layer `clientes` ahora (T7 la habría creado después) y la app podría importar el archivo aunque nada lo necesita.

## Decisión

La lógica del mock vive en `apps/web/server/utils/` (`clientes-store.ts`, `clientes-seed.ts`, `clientes-delay.ts`). Las rutas quedan en `apps/web/server/api/clientes/`.

## Por qué

En palabras de Ronald: para mantenerlo simple por ahora.

## Consecuencias

- Solo el servidor puede importar estos archivos; la app no puede usar el almacén ni los datos de ejemplo.
- Nuxt carga automáticamente lo que se exporta desde `server/utils`, así que las rutas usan `clientesStore` sin importarlo.
- Cuando se conecte la API real (Fase 3), estos archivos se borran junto con las rutas mock.
