# 0198 — La vista previa vive en Nueva factura y en la factura emitida

- **Fecha:** 2026-12-15
- **Estado:** aceptada
- **Decidido por:** Ronald Cadiz
- **Referencias:** `odd/tasks/vista-previa-de-la-factura.md` (S3, T1); tarea de Notion "T1 Register decisions as ADRs and document the DGII source"; [0137](0137-al-emitir-se-abre-la-factura-emitida.md); [0055](0055-encf-oculto-hasta-emitir.md)

## Contexto

La historia de Notion dice "quiero ver cómo quedará la factura antes de emitirla, para revisar los datos". El ADR 0137 dejó como consecuencia que esta historia "amplía esta misma página" (`/facturas/[id]`, la factura ya emitida). Había que decidir dónde se ve la vista previa.

## Opciones consideradas

1. **Antes de emitir, desde Nueva factura** — a favor: cumple la historia al pie de la letra / en contra: no cubre la factura emitida.
2. **En la factura emitida** — a favor: sigue la nota del ADR 0137 / en contra: no permite revisar antes de emitir.
3. **En los dos lugares, con un solo componente** — a favor: cubre ambos casos / en contra: más trabajo.

## Decisión

Opción 3. Un componente de comprobante que se usa en Nueva factura (borrador, sin e-NCF) y en `/facturas/[id]` (emitida, con e-NCF).

## Por qué

Ronald eligió esta opción sin añadir un motivo propio (al pedírselo respondió "Dale"). Pesaron los argumentos a favor que se le presentaron al elegir: cubre los dos casos con un único componente.

## Consecuencias

- El borrador no tiene e-NCF (ADR 0055); el componente debe mostrar ese caso.
- Resuelve la nota abierta del ADR 0137.
