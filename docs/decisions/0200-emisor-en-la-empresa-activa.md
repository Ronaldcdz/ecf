# 0200 — Los datos del emisor salen de la empresa activa de la sesión

- **Fecha:** 2026-12-15
- **Estado:** aceptada
- **Decidido por:** Ronald Cadiz
- **Referencias:** `odd/tasks/vista-previa-de-la-factura.md` (S5, T1); tarea de Notion "T1 Register decisions as ADRs and document the DGII source"; [0045](0045-sesion-simulada-con-pinia.md); `docs/dgii/informe-tecnico-e-cf-v1.0.pdf` §18.2.1.B, p. 29

## Contexto

La representación impresa lleva los datos del emisor: nombre comercial (si lo hubiera), razón social, sucursal (si aplica), RNC, dirección, municipio y provincia (`docs/dgii/informe-tecnico-e-cf-v1.0.pdf`, §18.2.1.B, p. 29). La empresa activa de la sesión (ADR 0045) solo tenía el nombre, y el alcance no incluye una pantalla de configuración de la empresa.

## Opciones consideradas

1. **Ampliar la empresa activa de la sesión** — a favor: sin endpoint nuevo; el login simulado ya la devuelve / en contra: cambia la forma de la sesión.
2. **Endpoint mock `/api/empresa` + `useEmpresa`** — a favor: más parecido a la API real / en contra: una ruta y un composable más.
3. **Copia del emisor en cada factura al emitir** — a favor: como el XML del e-CF / en contra: la vista previa antes de emitir igual necesita otra fuente.

## Decisión

Opción 1. El esquema de respuesta del login en `packages/shared` y la cuenta demo llevan los campos del emisor; Pinia los guarda en la empresa activa.

## Por qué

Ronald eligió esta opción sin añadir un motivo propio (al pedírselo respondió "Dale"). Pesaron los argumentos a favor que se le presentaron al elegir: no hace falta un endpoint nuevo y el login simulado ya devuelve la empresa.

## Consecuencias

- Una cookie de sesión antigua, sin los campos nuevos, cuenta como sesión cerrada: hay que volver a iniciar sesión.
- Municipio y provincia se guardan como códigos de la Tabla III y se imprimen como nombres. La sucursal queda fuera: la empresa demo no tiene.
- En la Fase 3 la API real puede mover estos datos a su propio recurso.
