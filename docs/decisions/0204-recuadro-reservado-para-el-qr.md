# 0204 — Se reserva el recuadro del código QR hasta la Fase 3

- **Fecha:** 2026-12-15
- **Estado:** aceptada
- **Decidido por:** Ronald Cadiz
- **Referencias:** `odd/tasks/vista-previa-de-la-factura.md` (S9, T1); tarea de Notion "T1 Register decisions as ADRs and document the DGII source"; `docs/dgii/informe-tecnico-e-cf-v1.0.pdf` §18.2.3, pp. 32–33

## Contexto

La representación impresa lleva un código QR abajo a la izquierda, a 2 cm del borde como mínimo y de 22 × 22 mm como mínimo, con el código de seguridad debajo y la fecha de firma digital (`docs/dgii/informe-tecnico-e-cf-v1.0.pdf`, §18.2.3, pp. 32–33). Esos datos dependen de la firma del proveedor de e-CF (Fase 3).

## Opciones consideradas

1. **Reservar el espacio con un recuadro** — a favor: la hoja ya tiene su forma final / en contra: un recuadro vacío.
2. **Omitirlo hasta la Fase 3** — a favor: solo se muestra lo que existe / en contra: la hoja cambia de forma al llegar el proveedor.

## Decisión

Opción 1. Un recuadro de 22 × 22 mm, a 2 cm del borde, con "Código QR — disponible en la Fase 3" y los campos "Código de seguridad" y "Fecha de firma" vacíos.

## Por qué

Ronald eligió esta opción sin añadir un motivo propio (al pedírselo respondió "Dale"). Pesaron los argumentos a favor que se le presentaron al elegir: la hoja ya tiene su forma final.

## Consecuencias

- En la Fase 3 el recuadro se reemplaza por el QR real.
