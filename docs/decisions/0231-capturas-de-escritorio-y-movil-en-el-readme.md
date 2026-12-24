# 0231 — El README añade capturas de escritorio y de móvil

- **Fecha:** 2026-12-23
- **Estado:** aceptada
- **Decidido por:** Ronald Cadiz
- **Referencias:** `odd/tasks/publicar-demo-mvp.md` (L21); [0221](0221-gif-del-recorrido-de-una-factura.md)

## Contexto

El README solo mostraba el GIF del recorrido, en escritorio (ADR 0221). Nada enseñaba la versión móvil.

## Opciones consideradas

1. **Dejar solo el GIF** — a favor: README más ligero / en contra: no se ve el móvil
2. **Añadir capturas fijas de las pantallas, también en móvil** — a favor: se ven sin esperar al GIF y enseñan el teléfono / en contra: hay que repetirlas si cambia una pantalla
3. **Preparar una imagen para compartir el repo en redes** — a favor: mejor tarjeta en LinkedIn / en contra: no se ve en el README

## Decisión

Opción 2, junto al GIF: dos capturas de escritorio (Facturas y Clientes) y tres de móvil (Facturas, una factura aceptada y Nueva factura).

## Por qué

Ronald lo pidió así: "Sí, un par más de capturas y también que se vea el móvil". Las pantallas concretas las propuso Claude.

## Consecuencias

- Las toma un script (`apps/web/playwright/capture-screens.ts`), que se repite cuando cambie una de esas pantallas.
- Van en modo claro, porque el GIF ya enseña el oscuro.
- Al tomarlas se vio que «Nueva factura» cortaba campos en el teléfono; se corrigió en el mismo PR.
