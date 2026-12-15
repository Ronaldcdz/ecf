# 0208 — La hoja impresa es sobria: negro sobre blanco

- **Fecha:** 2026-12-15
- **Estado:** aceptada
- **Decidido por:** Ronald Cadiz
- **Referencias:** `odd/tasks/vista-previa-de-la-factura.md` (S6, S8, T2); tarea de Notion "T2 Design the invoice document (modal, emitted page, printed sheets) in Claude Design"; `design/vista-previa-factura/`

## Contexto

El comprobante sigue la distribución del §18.2 de la DGII (ADR 0202) y se imprime en hoja Carta (ADR 0203) con una marca de no válido (ADR 0205). Faltaba elegir su estilo visual.

## Opciones consideradas

1. **Hoja A, sobria** (`01-hoja-sobria.html`) — negro sobre blanco, la marca en una franja arriba. A favor: poca tinta, la más parecida a un comprobante fiscal / en contra: menos presencia de la marca.
2. **Hoja B, con color** (`02-hoja-con-color.html`) — encabezado con franja azul de la marca y "NO VÁLIDO" en diagonal. A favor: más identidad / en contra: más tinta y la diagonal compite con los datos.

## Decisión

Opción 1. El tablero 02 queda en el repo como alternativa descartada.

## Por qué

Ronald eligió esta opción sin añadir un motivo propio ("Aprovado" y luego "Hoja A, sobria"). Pesaron los argumentos a favor que se le presentaron: gasta poca tinta y se parece más a un comprobante fiscal.

## Consecuencias

- La marca de no válido va solo en la franja superior, sin texto en diagonal.
- Los colores de la hoja son neutros; el color de la marca (amarillo de advertencia) es el único acento.
