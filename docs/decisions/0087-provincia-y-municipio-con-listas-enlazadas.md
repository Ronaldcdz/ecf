# 0087 — Provincia y municipio con dos listas enlazadas

- **Fecha:** 2026-11-26
- **Estado:** aceptada
- **Decidido por:** Ronald Cadiz
- **Referencias:** `odd/tasks/gestion-de-clientes.md` (S6, Decisión 2); `docs/dgii/formato-e-cf-v1.0.pdf` p. 84 (Tabla III); [0086](0086-campos-del-cliente.md); tarea de Notion "T1 Register decisions as ADRs"

## Contexto

El e-CF de la DGII identifica la ubicación del comprador con códigos de provincia y municipio de 6 dígitos (Tabla III). Había que decidir cómo el usuario elige la ubicación del cliente y qué valor se guarda.

## Opciones consideradas

1. **Dos campos de texto libre** — a favor: sin listas que mantener / en contra: errores de escritura y valores que no coinciden con los códigos de la DGII.
2. **Una sola lista plana con todos los municipios** — a favor: un solo campo / en contra: lista muy larga y sin relación visible con la provincia.
3. **Dos listas enlazadas: al elegir la provincia, la lista de municipios muestra solo los de esa provincia; se guardan los códigos de 6 dígitos** — a favor: el usuario solo elige entre valores válidos y los datos coinciden con la Tabla III / en contra: hay que mantener la lista de la Tabla III en `packages/shared`.

## Decisión

Provincia y municipio son dos listas enlazadas. La app guarda los códigos de 6 dígitos de la Tabla III, y la lista vive en `packages/shared`.

## Por qué

En palabras de Ronald: es la forma más fácil de mostrar dónde está ubicado el cliente.

## Consecuencias

- La lista de la Tabla III se escribe una vez en `packages/shared`, con la página de la DGII como fuente, y lleva tests.
- Si la DGII actualiza la Tabla III, hay que actualizar esa lista.
- El formulario depende de que municipio se reinicie cuando cambia la provincia (se probará en el E2E del modal).
