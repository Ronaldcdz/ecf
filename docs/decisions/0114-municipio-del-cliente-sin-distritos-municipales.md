# 0114 — El municipio del cliente no incluye distritos municipales

- **Fecha:** 2026-11-30
- **Estado:** aceptada
- **Decidido por:** Ronald Cadiz
- **Referencias:** `odd/tasks/gestion-de-clientes.md` (S4, S6, T4); `docs/dgii/formato-e-cf-v1.0.pdf` pp. 62–83 (Tabla III) y p. 14 (campos 44 y 45); [0086](0086-campos-del-cliente.md); tarea de Notion "T4 Tabla III (provincias and municipios) in packages/shared + tests"

## Contexto

La Tabla III de la DGII tiene tres niveles de códigos de 6 dígitos: provincia (por ejemplo `320000`), municipio (`320100`) y distrito municipal (`320101`, marcado «D. M.»). El campo `<MunicipioComprador>` pide «un código de la Tabla III», pero ni el formato ni el informe técnico dicen cuál de los niveles debe ir ahí. Hay 32 provincias, 155 municipios y unos 389 distritos municipales.

## Opciones consideradas

1. **Solo municipios** — a favor: lista corta (155 códigos), un desplegable fácil de usar; los distritos van en la dirección / en contra: el código del distrito municipal no queda guardado como dato.
2. **Municipios y distritos municipales** — a favor: el cliente guarda el nivel más detallado de la tabla / en contra: lista mucho más larga (unos 540 códigos), con distritos que pueden ser muy grandes, y un desplegable más difícil de usar.

## Decisión

El desplegable «Municipio» lista solo los municipios (códigos que terminan en `00`, sin los de provincia). Los distritos municipales no se guardan como código.

## Por qué

En palabras de Ronald: porque los distritos municipales pueden ser demasiado grandes, y prefiere que el cliente los escriba en el campo «Dirección».

## Consecuencias

- `packages/shared` guarda 32 provincias y 155 municipios; un municipio pertenece a una sola provincia (sus dos primeros dígitos).
- Si más adelante la DGII o el proveedor de e-CF exige el distrito municipal, hay que agregar ese nivel a la tabla y al cliente, y registrar la decisión.
- El documento de la DGII no aclara qué nivel espera `<MunicipioComprador>`; si el proveedor de e-CF rechaza estos códigos, hay que revisar este ADR.
