# 0092 — Rechazar documentos duplicados

- **Fecha:** 2026-11-26
- **Estado:** aceptada
- **Decidido por:** Ronald Cadiz
- **Referencias:** `odd/tasks/gestion-de-clientes.md` (S10, Decisión 6); [0086](0086-campos-del-cliente.md); tarea de Notion "T1 Register decisions as ADRs"

## Contexto

El cliente se identifica por su RNC o cédula. Había que decidir qué pasa cuando el usuario crea o edita un cliente con un número de documento que ya existe.

## Opciones consideradas

1. **Permitir duplicados** — a favor: formulario sin restricciones / en contra: dos clientes con el mismo documento, y la factura no sabría a cuál referirse.
2. **Permitir duplicados con una advertencia** — a favor: avisa sin bloquear / en contra: el usuario puede ignorar el aviso y crear el duplicado igual.
3. **Rechazar el duplicado y mostrar un error en el campo del documento** — a favor: cada documento pertenece a un solo cliente / en contra: hace falta una comprobación en el servidor.

## Decisión

Un número de documento duplicado se rechaza, y el formulario muestra el error en el campo del documento.

## Por qué

En palabras de Ronald: porque deben ser únicos.

## Consecuencias

- La comprobación vive en el servidor (el mock en T5 y, en la Fase 3, la API real), porque el navegador no conoce todos los clientes si algún día hay paginación. El error vuelve con el formato `{ campo: [mensajes] }` de `packages/shared`.
- Al editar un cliente, su propio documento no cuenta como duplicado.
- La unicidad es sobre el número guardado (solo dígitos). Un RNC (9 dígitos) y una cédula (11 dígitos) nunca coinciden.
- Los tests de T5 deben cubrir crear con un documento repetido y editar sin cambiar el documento.
