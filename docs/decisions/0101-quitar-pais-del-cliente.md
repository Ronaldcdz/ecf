# 0101 — Quitar el campo país del cliente

- **Fecha:** 2026-11-26
- **Estado:** aceptada
- **Decidido por:** Ronald Cadiz
- **Referencias:** `odd/tasks/gestion-de-clientes.md` (S4, L3); `docs/dgii/formato-e-cf-v1.0.pdf` p. 14 (campo 46 `<PaisComprador>`); [0086](0086-campos-del-cliente.md), [0100](0100-campos-obligatorios-del-cliente.md); tarea de Notion "T1 Register decisions as ADRs"

## Contexto

El ADR 0086 incluyó el campo país entre los datos del cliente, siguiendo los campos del comprador del e-CF (41–46). Al revisar el formato de la DGII, el campo 46 `<PaisComprador>` tiene el código de obligatoriedad `0` ("No corresponde: el dato no debe ir en un determinado documento") para los tipos 31, 32, 33 y 34, y `3` (opcional) solo para el tipo 46. El alcance actual (`docs/alcance.md`) incluye 31, 32, 33 y 34; el tipo 46 no está en el alcance.

## Opciones consideradas

1. **Quitar el país del cliente** — a favor: el cliente solo guarda datos que los e-CF del alcance pueden usar / en contra: si se agrega el tipo 46, hay que agregar el campo después.
2. **Mantener el país como campo opcional para un posible tipo 46** — a favor: el dato ya estaría guardado si llega el tipo 46 / en contra: un campo que ningún e-CF del alcance usa, y que no puede ir en facturas 31 ni 32.

## Decisión

El cliente no guarda el país. Se agregará cuando se agregue el e-CF tipo 46.

## Por qué

En palabras de Ronald: porque lo agregaremos cuando agreguemos el e-CF 46.

## Consecuencias

- El cliente quedó con ocho campos (siete tras quitar el contacto, ADR 0102): tipo y número de documento, razón social, contacto, correo, dirección, provincia y municipio. Se actualizaron S4 y S5 del ODD y los ADR 0086 y 0100.
- Cuando se decida emitir e-CF 46, hay que agregar `pais` (máximo 60 caracteres) al esquema de `packages/shared`, al formulario y al mock, y registrar la decisión.
- Desaparece el punto abierto del ODD sobre el valor por defecto del país.
