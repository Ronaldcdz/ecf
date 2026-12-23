# 0226 — El mock de la demo vive en `apps/web/demo/`

- **Fecha:** 2026-12-23
- **Estado:** aceptada
- **Decidido por:** Ronald Cadiz
- **Referencias:** `odd/tasks/publicar-demo-mvp.md` (S5, S6, L10); [0225](0225-datos-de-la-demo-en-localstorage.md)

## Contexto

Con los datos en localStorage, el mock de clientes, servicios y facturas pasa del servidor al navegador. Las facturas necesitan los datos de los otros dos.

## Opciones consideradas

1. **Una carpeta `apps/web/demo/`, sin las rutas del servidor** — a favor: una sola fuente de datos y fácil de borrar en la Fase 3 / en contra: las pruebas E2E que interceptan peticiones hay que adaptarlas
2. **Repartido en cada layer** — a favor: cada layer guarda lo suyo / en contra: facturas necesitaría archivos internos de otras layers, contra el ADR [0153](0153-facturas-usa-los-composables-de-clientes-y-servicios.md)
3. **Carpeta `demo/` y conservar las rutas** — a favor: el desarrollo sigue usando peticiones / en contra: dos fuentes de datos que hay que mantener iguales

## Decisión

Opción 1. La ruta del login se queda en el servidor.

## Por qué

Ronald eligió la opción recomendada por Claude y no añadió un motivo propio. El motivo propuesto por Claude: todo queda junto y en la Fase 3 se borra la carpeta y se reconectan los tres archivos `*-request.ts`.

## Consecuencias

- Cambian dos reglas de `CLAUDE.md`: dónde viven los mocks y dónde termina el flujo de datos.
- Las pruebas E2E simulan errores con un punto que solo existe en desarrollo.
