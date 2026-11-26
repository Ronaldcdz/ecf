# 0100 — Campos obligatorios del cliente

- **Fecha:** 2026-11-26
- **Estado:** aceptada
- **Decidido por:** Ronald Cadiz
- **Referencias:** `odd/tasks/gestion-de-clientes.md` (S5, Decisión 13); [0086](0086-campos-del-cliente.md), [0093](0093-validar-documento-solo-longitud-y-digitos.md); tarea de Notion "T1 Register decisions as ADRs"

## Contexto

El cliente tiene ocho campos (ADR 0086 y 0101). Había que decidir cuáles son obligatorios al crear o editar un cliente.

## Opciones consideradas

1. **Solo tipo de documento, número de documento y razón social** — a favor: crear un cliente es rápido y el formulario no frena al usuario / en contra: puede haber clientes sin datos de contacto.
2. **Además el correo, para poder enviar la factura al cliente** — a favor: todo cliente se puede contactar / en contra: obliga a pedir un correo incluso a clientes que no lo tienen o no lo necesitan.
3. **Todos los campos** — a favor: los datos del cliente siempre están completos / en contra: formulario largo y difícil de completar.

## Decisión

Solo son obligatorios el tipo de documento, el número de documento y la razón social. El resto es opcional.

## Por qué

En palabras de Ronald: cuantos menos campos obligatorios, mejor.

## Consecuencias

- Los esquemas de `packages/shared` marcan como opcionales contacto, correo, dirección, provincia y municipio. El correo, si se escribe, debe tener un formato válido (máximo 80 caracteres).
- Un cliente sin correo ni dirección no se podrá contactar desde el sistema; si una factura futura lo necesita, hay que revisar esta decisión.
- Los tests de T3 cubren crear un cliente solo con los tres campos obligatorios.
