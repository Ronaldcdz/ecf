# 0196 — La consulta de estado no tiene límite de tiempo en la app

- **Fecha:** 2026-12-14
- **Estado:** aceptada
- **Decidido por:** Ronald Cadiz
- **Referencias:** `odd/tasks/estado-de-cada-e-cf.md` (S7, S8); tarea de Notion "T5 Status polling composable + tests"; [0184](0184-esperas-crecientes-de-la-consulta.md); [0191](0191-fallo-de-una-consulta-del-estado.md)

## Contexto

La verificación de T5 mostró que, si una consulta se queda colgada, la secuencia se detiene: la pantalla sigue "consultando", sin botón ni aviso.

## Opciones consideradas

1. **Sin límite en la app** — a favor: ninguna regla nueva / en contra: depende de que el servidor o el navegador corten la petición.
2. **Límite de 5 s** — a favor: el usuario se entera pronto / en contra: una respuesta lenta pero válida se da por fallida.
3. **Límite de 15 s** — a favor: tolera un servidor lento / en contra: la espera se alarga si fallan varias.

## Decisión

Opción 1. El límite lo pone la API.

## Por qué

En palabras de Ronald: "Sin límite porque eso lo define el backend en los headers". Aclaración antes de confirmar: los headers llegan con la respuesta, así que no pueden cortar una petición que no responde; lo que hace el backend es cortar él mismo y responder con un error. Ronald mantuvo la decisión con esa condición.

## Consecuencias

La API (Fase 3) debe limitar cuánto tarda la consulta de estado y responder con un error (por ejemplo, 408 o 504); la app ya lo cuenta como un intento fallido. Una red caída a mitad de la petición queda a cargo del navegador.
