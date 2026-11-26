# 0093 — Validar el documento solo por longitud y dígitos

- **Fecha:** 2026-11-26
- **Estado:** aceptada
- **Decidido por:** Ronald Cadiz
- **Referencias:** `odd/tasks/gestion-de-clientes.md` (S2, Decisión 7); [0092](0092-rechazar-documentos-duplicados.md); tarea de Notion "T1 Register decisions as ADRs"

## Contexto

La historia pide: "Validación de RNC (9 dígitos) o cédula (11 dígitos) con el esquema de packages/shared". Había que decidir hasta dónde llega esa validación.

## Opciones consideradas

1. **Solo longitud y dígitos (RNC 9, cédula 11)** — a favor: simple, es lo que pide el criterio de la historia y no inventa reglas / en contra: acepta números con la forma correcta pero que no existen.
2. **Longitud, dígitos y dígito verificador** — a favor: detecta errores de digitación / en contra: requiere el algoritmo oficial, y hoy `docs/dgii/` no lo tiene como fuente (CLAUDE.md prohíbe inventar reglas fiscales).
3. **Además, comprobar que el documento existe en la DGII** — a favor: garantiza que el cliente es real / en contra: necesita una API externa que aún no está decidida.

## Decisión

El esquema comprueba que el documento tenga solo dígitos y la longitud correcta: 9 para RNC, 11 para cédula.

## Por qué

En palabras de Ronald: para mantenerlo simple por ahora.

## Consecuencias

- Un número con la forma correcta pero inexistente se acepta. Eso queda fuera del alcance de esta historia.
- Si se agrega el dígito verificador o la consulta a la DGII, primero hay que tener la fuente en `docs/dgii/`, y el esquema compartido sigue siendo el único lugar donde se valida.
- Los tests de `packages/shared` (T3) cubren los casos borde: 8, 10 y 12 dígitos, letras, espacios y guiones.
