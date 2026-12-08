# 0137 — Al emitir, se abre la página de la factura emitida

- **Fecha:** 2026-12-04
- **Estado:** aceptada
- **Decidido por:** Ronald Cadiz
- **Referencias:** `odd/tasks/crear-factura-31-32.md` (S5, L2 decisión 1); tarea de Notion "T1 Register decisions as ADRs" (historia "Crear factura 31/32 con líneas, ITBIS y totales"); [0055](0055-encf-oculto-hasta-emitir.md); `docs/alcance.md`

## Contexto

La historia "Crear factura 31/32" termina con el botón "Emitir" (ADR 0051). El listado de facturas y la vista previa son historias posteriores de la Fase 2, así que había que decidir adónde lleva la app al usuario cuando la API simulada confirma la emisión y asigna el e-NCF.

## Opciones consideradas

1. **Ir a la factura emitida** — a favor: el usuario ve el comprobante con su e-NCF; la página sirve de base para la historia de vista previa / en contra: una página más en esta historia.
2. **Volver a /facturas con un toast** — a favor: no hay página nueva / en contra: /facturas sigue vacía hasta la historia del listado, y el e-NCF solo se ve en un toast que desaparece.
3. **Quedarse y limpiar el formulario** — a favor: emitir otra factura enseguida / en contra: el e-NCF también queda solo en un toast.

## Decisión

Al emitir, la app navega a `/facturas/[id]`: una página simple de la factura emitida con el e-NCF, la fecha de vencimiento de la secuencia (solo en el 31), el comprador, las líneas y los totales.

## Por qué

En palabras de Ronald: "Porque en cuanto se emite una factura, se querrá imprimir."

## Consecuencias

- La representación impresa válida (PDF con código QR y código de seguridad) está en la Fase 3 (`docs/alcance.md`): depende del proveedor de e-CF, que sigue pendiente. En esta historia la página muestra los datos, pero todavía no es un comprobante imprimible.
- La historia "Vista previa de la factura" amplía esta misma página.
- Se usa el patrón POST → redirect: recargar la página de la factura no la emite otra vez.
