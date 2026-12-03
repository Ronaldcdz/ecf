# 0136 — Precio máximo del servicio

- **Fecha:** 2026-12-03
- **Estado:** aceptada
- **Decidido por:** Ronald Cadiz
- **Referencias:** `odd/tasks/gestion-de-servicios.md` (S6, L4); `docs/dgii/formato-e-cf-v1.0.pdf` p. 40 (campo 25 `<PrecioUnitarioItem>`); [0129](0129-precio-desde-cero-con-dos-decimales.md); revisión de gentle-ai del commit `11228df` (hallazgo R3-001); tarea de Notion "T3 Service schema and ITBIS rates in packages/shared + tests"

## Contexto

El esquema del servicio aceptaba cualquier precio desde 0 con hasta 2 decimales (ADR 0129), sin máximo. La revisión automática (R3-001) advirtió que un `number` de JavaScript guarda unos 15–16 dígitos en total: por encima de unos RD$10,000 millones, la comprobación de 2 decimales deja de ser exacta (rechaza precios válidos o acepta decimales de más). La DGII limita el campo 25 a 16 enteros, así que un precio enorme pasaría el formulario y fallaría al armar el e-CF.

## Opciones consideradas

1. **Máximo de RD$999,999,999.99** — a favor: muy por debajo del punto donde falla la comprobación de decimales, y de sobra para un servicio / en contra: un límite más que el de la DGII.
2. **Otro máximo** — sin propuesta concreta.
3. **Sin máximo, solo corregir comentarios y tests** — a favor: igual que antes / en contra: el problema de precisión sigue ahí.
4. **Dejar todos los hallazgos para después** — a favor: avanzar con T4 / en contra: el problema queda abierto.

## Decisión

El precio unitario acepta como máximo RD$999,999,999.99. Por encima, el formulario muestra "El precio no puede pasar de RD$999,999,999.99.". En la misma corrección se atendieron los otros cuatro hallazgos de la revisión: el comentario del rango seguro de la comprobación de decimales (R2-001), el comentario del orden alfabético (R2-002), el mensaje en español cuando la descripción no es texto (R3-002) y un test del orden de servicios con el mismo nombre (R3-003).

## Por qué

Ronald eligió la opción 1 ("A"), corregir todo ahora con ese máximo.

## Consecuencias

- Si un día un servicio necesita un precio mayor, hay que subir el máximo y revisar la comprobación de decimales; para montos que crecen sin límite (totales de factura) conviene trabajar en centavos enteros.
