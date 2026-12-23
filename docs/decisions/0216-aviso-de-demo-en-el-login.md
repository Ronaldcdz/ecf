# 0216 — El aviso de demo aparece solo en el login

- **Fecha:** 2026-12-22
- **Estado:** aceptada; el texto fue sustituido por [0228](0228-texto-del-aviso-con-plazo.md)
- **Decidido por:** Ronald Cadiz
- **Referencias:** `odd/tasks/publicar-demo-mvp.md` (S6, Decisión 2); [0215](0215-demo-en-memoria-con-id-fijos.md); [0070](0070-boton-demo-solo-rellena-el-formulario.md); tarea de Notion "T1 Register decisions as ADRs (0215–0223)"

## Contexto

En la demo publicada, lo que se crea puede desaparecer y otros visitantes pueden verlo. Sin aviso parece un error, y alguien podría escribir el RNC o la cédula de una persona real.

## Opciones consideradas

1. **Solo en el login** — a favor: se lee una vez, antes de entrar, y no ocupa las pantallas de trabajo ni el GIF / en contra: quien ya tiene la sesión abierta no lo ve
2. **Franja fija en todas las pantallas** — a favor: siempre visible / en contra: ocupa espacio y aparece en el GIF
3. **En el login y una etiqueta "Demo" en el encabezado** — a favor: aviso completo y un recordatorio corto / en contra: toca también el layout
4. **Solo en el README** — a favor: sin cambios en la interfaz / en contra: quien llega directo al enlace no lo ve

## Decisión

Opción 1, con el texto: "Demo con datos simulados. Lo que crees puede borrarse y otros visitantes pueden verlo. No uses datos reales."

## Por qué

Ronald eligió la opción recomendada por Claude y no añadió un motivo propio. El motivo propuesto por Claude: el aviso se lee justo antes de entrar y no resta espacio a las pantallas de trabajo.

## Consecuencias

- El login cambia, así que su diseño se aprueba antes de programarlo (ADR 0023).
- El aviso se retira o se cambia cuando la API real sustituya al mock.
