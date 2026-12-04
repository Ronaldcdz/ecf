# 0132 — Bien o servicio y tasa de ITBIS sin valor inicial

- **Fecha:** 2026-12-03
- **Estado:** aceptada
- **Decidido por:** Ronald Cadiz
- **Referencias:** `odd/tasks/gestion-de-servicios.md` (T2, L3); canvas de Claude Design "FacturaRD — Layout" (https://claude.ai/artifact/3g7JXRsoMDMz3JG8vZAunZ), versión 108; [0121](0121-campos-obligatorios-del-servicio.md), [0123](0123-tasas-de-itbis-del-servicio.md); tarea de Notion "T2 Design the service list and the create/edit modal in Claude Design"

## Contexto

Bien o servicio y tasa de ITBIS son obligatorios (ADR 0121). Al diseñar el formulario había que decidir el control de cada uno y si empiezan con un valor marcado. En el ADR 0121 se descartó la opción de dejar "Servicio" marcado por defecto.

## Opciones consideradas

1. **Bien o servicio como dos botones juntos ("Servicio | Bien") y tasa como desplegable, ambos sin valor inicial** — a favor: el usuario elige cada vez y no queda un valor equivocado sin notarlo / en contra: dos clics más por servicio.
2. **Los mismos controles con "Servicio" y "18 %" marcados** — a favor: más rápido en el caso común / en contra: contradice el ADR 0121 y un valor por defecto puede quedar mal.

## Decisión

Bien o servicio es un grupo de dos botones de radio ("Servicio | Bien") y la tasa es un desplegable con 18 %, 16 %, 0 % y Exento. Ninguno empieza con un valor marcado; si se guarda vacío, cada uno muestra su error.

## Por qué

Ronald aprobó la propuesta del diseño sin cambios ("Aprovado"). La propuesta sigue el ADR 0121: obligatorio y sin valor por defecto.

## Consecuencias

- Mensajes de error: "Elige si es un bien o un servicio." y "Elige la tasa de ITBIS.".
