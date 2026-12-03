# 0086 — Campos del cliente

- **Fecha:** 2026-11-26
- **Estado:** aceptada
- **Decidido por:** Ronald Cadiz
- **Referencias:** `odd/tasks/gestion-de-clientes.md` (S4, S5, Decisión 1); `docs/dgii/formato-e-cf-v1.0.pdf` pp. 13–14 (campos 38, 40 y 42–45 del comprador); [0101](0101-quitar-pais-del-cliente.md), [0102](0102-quitar-contacto-del-cliente.md); tarea de Notion "T1 Register decisions as ADRs"

## Contexto

La historia "Gestión de clientes (RNC o cédula)" necesita definir qué datos guarda un cliente. El formato e-CF de la DGII define los datos del comprador (campos 38, 40 y 42–45 que aplican a los e-CF 31, 32, 33 y 34), y la factura los tomará del cliente. Había que decidir cuántos de esos datos guardar.

## Opciones consideradas

1. **Solo documento y razón social** — a favor: formulario corto, rápido de llenar / en contra: el usuario tiene poca información para reconocer al cliente.
2. **Solo los campos que la DGII exige al comprador** — a favor: cero datos de más / en contra: se pierden datos de contacto útiles para el negocio.
3. **Todos los campos del comprador que aplican a los e-CF del alcance (tipo y número de documento, razón social, contacto, correo, dirección, provincia, municipio; el contacto se quitó después, ADR 0102)** — a favor: el usuario ve y guarda toda la información útil de cada cliente, y los datos ya coinciden con el e-CF / en contra: formulario más largo.

## Decisión

El cliente guarda los campos del comprador del formato e-CF que aplican a los tipos del alcance: tipo y número de documento, razón social, correo, dirección, provincia y municipio. El país y el contacto se quitaron después (ADR 0101 y 0102).

## Por qué

En palabras de Ronald: quiere guardar la mayor cantidad posible de información útil para que los usuarios puedan identificar con qué cliente están trabajando.

## Consecuencias

- El formulario es más largo. Para compensarlo, solo tipo de documento, número de documento y razón social son obligatorios (S5); el resto es opcional.
- Como los campos siguen el formato e-CF, la factura podrá reutilizarlos sin convertirlos.
- Si la DGII cambia los campos del comprador, hay que revisar el esquema del cliente en `packages/shared`.
