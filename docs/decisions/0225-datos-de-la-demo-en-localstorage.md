# 0225 — La demo guarda los datos en localStorage

- **Fecha:** 2026-12-23
- **Estado:** aceptada
- **Decidido por:** Ronald Cadiz
- **Referencias:** `odd/tasks/publicar-demo-mvp.md` (T6, S5, L9); sustituye en parte a [0215](0215-demo-en-memoria-con-id-fijos.md); [0098](0098-mock-en-memoria-con-clientes-de-ejemplo.md)

## Contexto

El ADR 0215 dejó los datos en la memoria del servidor y pidió comprobarlo en Vercel. El 2026-12-23 se midió en `ecf-rd.vercel.app` con visitas completas en un navegador: en 6 de 11, la factura recién emitida no aparecía en la lista o daba 404 al abrirla (2 de 5 con un visitante, 4 de 6 con dos a la vez). Vercel usa varias instancias y cada una tiene su propia memoria y su propia numeración: dos visitas recibieron el mismo e-NCF.

## Opciones consideradas

1. **Redis con datos por visitante** — a favor: el mock sigue en el servidor, como la API real / en contra: servicio externo, credenciales y más código
2. **localStorage** — a favor: sin servicio externo ni credenciales, y cada visitante ve solo lo suyo / en contra: el servidor no puede leerlo, así que el mock pasa al navegador y se aleja del recorrido de la Fase 3
3. **Redis común para todos** — a favor: los datos no se pierden / en contra: los visitantes mezclan sus datos y hay que limpiarlos
4. **Dejar la memoria del servidor** — a favor: sin cambios / en contra: las facturas nuevas siguen desapareciendo

## Decisión

Opción 2.

## Por qué

En palabras de Ronald: "Que sea LS porque solo es para demo". Claude recomendó la opción 1 por su parecido con el sistema real. Ronald propuso considerar localStorage por su nombre y lo eligió.

## Consecuencias

- La regla de `CLAUDE.md` "Los mocks viven en `apps/web/server/api/`" deja de cumplirse para clientes, servicios y facturas; se actualiza cuando se apruebe el plan.
- El aviso del login ([0216](0216-aviso-de-demo-en-el-login.md)) deja de ser cierto donde dice que otros visitantes pueden ver los datos.
- Lo creado no pasa de un navegador a otro y se pierde si el visitante borra los datos del sitio.
- En la Fase 3 hay que retirar este mock y volver a llamar a la API.
