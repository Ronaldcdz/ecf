# 0212 — La vista previa avisa de las líneas incompletas

- **Fecha:** 2026-12-22
- **Estado:** aceptada
- **Decidido por:** Ronald Cadiz
- **Referencias:** `odd/tasks/vista-previa-de-la-factura.md` (S4, T7); ADR 0138 (cálculo compartido de los totales)

## Contexto

La hoja solo muestra las líneas que cuentan en los totales. Una línea sin tasa de ITBIS o con un número no válido no aparece, y sin un aviso parece que se perdió.

## Opciones consideradas

1. **Avisar en el modal** — por ejemplo, "2 líneas incompletas no se muestran".
2. **Dejarlo sin aviso** — es coherente con los totales, pero la línea desaparece sin explicación.

## Decisión

Opción 1.

## Por qué

Ronald respondió "Sí" a la propuesta de añadir el aviso. El motivo propuesto por Claude: que una línea no desaparezca sin explicación.

## Consecuencias

- El aviso sale en el modal, no en la hoja: no se imprime.
- Una fila vacía sin tocar no cuenta como incompleta.
