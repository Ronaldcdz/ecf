# 0191 — Una consulta fallida se reintenta; si falla la última, aviso temporal

- **Fecha:** 2026-12-14
- **Estado:** aceptada
- **Decidido por:** Ronald Cadiz
- **Referencias:** `odd/tasks/estado-de-cada-e-cf.md` (S8); tarea de Notion "T1 Register decisions as ADRs and document the DGII source"; [0183](0183-consulta-automatica-del-estado.md); [0184](0184-esperas-crecientes-de-la-consulta.md)

## Contexto

Una de las consultas automáticas del estado puede fallar, por ejemplo por un corte de red.

## Opciones consideradas

1. **Ignorar el fallo y seguir con el ritmo** — a favor: no molesta por un fallo pasajero / en contra: el usuario no sabe que hubo un error.
2. **Detenerse en el primer fallo y mostrar el error** — a favor: es transparente / en contra: un tropiezo momentáneo interrumpe la consulta.

## Decisión

Opción 1, con un añadido de Ronald: cada fallo cuenta como intento y, si el que falla es el último, se muestra un aviso temporal (toast) que desaparece solo.

## Por qué

En palabras de Ronald: "Para seguir intentando y ya si en el último intento falla mostrarle un error tipo snack que desaparezca solo".

## Consecuencias

- Los fallos intermedios no se ven.
- El toast es adicional: la pantalla sigue diciendo que la factura está en proceso y ofrece "Consultar de nuevo" (ADR 0184).
