# 0213 — Los E2E de Firefox tienen 60 segundos por test

- **Fecha:** 2026-12-22
- **Estado:** aceptada
- **Decidido por:** Ronald Cadiz
- **Referencias:** `apps/web/playwright.config.ts`; `odd/tasks/vista-previa-de-la-factura.md` (L10); ADR 0061 (tres navegadores), ADR 0062 (servidor de desarrollo), ADR 0064 (tres workers)

## Contexto

Al correr todos los E2E de Nueva factura, los primeros tests de Firefox tardan entre 25 y 32 segundos contra el servidor de desarrollo. El límite por defecto de Playwright es 30 segundos por test, así que alguno falla por tiempo: 2 fallos sin la vista previa (T7) y 1 con ella.

## Opciones consideradas

1. **Subir el límite a 60 segundos solo en Firefox** — deja margen a los primeros tests; uno que se quede colgado tarda más en avisar.
2. **Dejar los 30 segundos** — la corrida completa sigue fallando aunque el código esté bien.

## Decisión

Opción 1.

## Por qué

Ronald respondió "Sí" a la recomendación de Claude. El motivo propuesto por Claude: que los tests fallen por errores del código y no por la lentitud del arranque.

## Consecuencias

- Chromium y WebKit conservan el límite de 30 segundos.
- Primera corrida completa con el límite nuevo: 62 tests pasan. El más lento de Firefox tardó 49.6 segundos, así que el margen es de unos 10 segundos; si vuelve a fallar por tiempo, hay que acelerar el arranque y no subir más el límite.
- El límite de las comprobaciones (`expect`, 5 segundos) no cambia.
