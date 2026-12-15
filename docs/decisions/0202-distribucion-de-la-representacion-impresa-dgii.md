# 0202 — El comprobante sigue la distribución de la representación impresa de la DGII

- **Fecha:** 2026-12-15
- **Estado:** aceptada
- **Decidido por:** Ronald Cadiz
- **Referencias:** `odd/tasks/vista-previa-de-la-factura.md` (S6, T1); tarea de Notion "T1 Register decisions as ADRs and document the DGII source"; `docs/dgii/informe-tecnico-e-cf-v1.0.pdf` §18.2, pp. 29–33

## Contexto

La DGII fija "un orden y lugar específico" para los datos de la representación impresa (`docs/dgii/informe-tecnico-e-cf-v1.0.pdf`, §18, p. 28 y §18.2, pp. 29–33): arriba a la derecha el tipo de e-CF en palabras, el e-NCF y el vencimiento de la secuencia; arriba a la izquierda el emisor y la fecha de emisión; debajo el comprador; en el centro el detalle y los totales.

## Opciones consideradas

1. **Orden y lugar del §18.2** — a favor: el PDF de la Fase 3 reutiliza la estructura / en contra: menos libertad de diseño.
2. **Diseño propio con los mismos datos** — a favor: más cercano a la UI actual / en contra: en la Fase 3 habría que reacomodarlo.

## Decisión

Opción 1. Encabezado, detalle y totales en el lugar que indica el §18.2.

## Por qué

Ronald eligió esta opción sin añadir un motivo propio (al pedírselo respondió "Dale"). Pesaron los argumentos a favor que se le presentaron al elegir: el PDF de la Fase 3 podrá reutilizar la misma estructura.

## Consecuencias

- Detalle por línea: cantidad, "E" a la izquierda de la descripción si es exento, descripción, unidad de medida en palabras, precio, ITBIS y valor (p. 31).
- Totales: subtotal gravado, subtotal exento, total ITBIS y total (pp. 31–32).
