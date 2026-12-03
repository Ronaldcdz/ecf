# 0102 — Quitar el campo contacto del cliente

- **Fecha:** 2026-11-26
- **Estado:** aceptada
- **Decidido por:** Ronald Cadiz
- **Referencias:** `odd/tasks/gestion-de-clientes.md` (S4, S7, S14, L4); `docs/dgii/formato-e-cf-v1.0.pdf` p. 14 (campo 41 `<ContactoComprador>`); [0086](0086-campos-del-cliente.md), [0089](0089-campos-de-busqueda-y-filtros-de-la-lista.md), [0099](0099-columnas-orden-y-sin-paginacion-de-la-lista.md), [0100](0100-campos-obligatorios-del-cliente.md); tarea de Notion "T2 Design the client list and the create/edit modal in Claude Design"

## Contexto

El ADR 0086 incluyó el contacto entre los datos del cliente. En el formato de la DGII, el campo 41 `<ContactoComprador>` es "Nombre y teléfono de contacto del comprador": un solo texto de hasta 80 caracteres, sin validación. Su código de obligatoriedad es `3` (opcional) para los tipos 31, 32, 33 y 34, así que, a diferencia del país (ADR 0101), los e-CF del alcance sí pueden llevarlo. Al diseñar el filtro de contacto de la lista (ADR 0089), surgió la duda de si guardarlo.

## Opciones consideradas

1. **Separarlo en dos campos (nombre y teléfono de contacto)** y unirlos en `<ContactoComprador>` al crear el e-CF — a favor: datos más ordenados y fáciles de buscar / en contra: dos campos más en el formulario.
2. **Quitar el contacto del cliente** — a favor: formulario y lista más simples / en contra: las facturas 31 y 32 no llevarán contacto, aunque la DGII lo permite.

## Decisión

El cliente no guarda el contacto. Se quita del formulario, de la lista y de los filtros.

## Por qué

En palabras de Ronald: para mantener la interfaz más limpia. Antes de decidir, Ronald supo que el campo es opcional y válido para 31 y 32.

## Consecuencias

- El cliente queda con siete campos: tipo y número de documento, razón social, correo, dirección, provincia y municipio. Se actualizaron S4, S7 y S14 del ODD y los ADR 0086, 0089, 0099, 0100 y 0101.
- La lista ya no tiene columna ni filtro de contacto: el único filtro es provincia (ADR 0089).
- Los e-CF 31 y 32 se emitirán sin `<ContactoComprador>`. Es válido porque el campo es opcional.
- Si más adelante se necesita el contacto, hay que decidir si se guarda como un solo texto o como nombre y teléfono separados, y registrarlo.
