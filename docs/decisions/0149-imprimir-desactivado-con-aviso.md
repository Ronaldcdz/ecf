# 0149 — Botón "Imprimir" desactivado, con aviso, en la factura emitida

- **Fecha:** 2026-12-04
- **Estado:** sustituida por [0201](0201-imprimir-activo-con-marca-de-no-valido.md)
- **Decidido por:** Ronald Cadiz
- **Referencias:** `odd/tasks/crear-factura-31-32.md` (S5, T2); tarea de Notion "T2 Update the Nueva factura design and design the emitted invoice and draft modals"; [canvas](https://claude.ai/artifact/3g7JXRsoMDMz3JG8vZAunZ) versión 119; [0137](0137-al-emitir-se-abre-la-factura-emitida.md); `docs/alcance.md`

## Contexto

Ronald eligió abrir la factura emitida porque "se querrá imprimir" (ADR 0137), pero la representación impresa válida (PDF con código QR y código de seguridad) llega en la Fase 3, con el proveedor de e-CF. La página de la factura emitida tenía que mostrar qué pasa con la impresión mientras tanto.

## Opciones consideradas

1. **"Imprimir" desactivado, con el aviso "La representación impresa con código QR estará disponible al conectar el proveedor de e-CF."** — a favor: el usuario ve que la función existe y sabe por qué todavía no está / en contra: un botón que no se puede usar.
2. **Sin botón hasta la Fase 3** — a favor: la pantalla solo muestra lo que funciona / en contra: el usuario no sabe si podrá imprimir.
3. **Imprimir la página con el navegador** — a favor: se puede imprimir ya / en contra: el papel no sería un comprobante válido (sin QR ni código de seguridad).

## Decisión

Opción 1. Al lado está el botón principal "Nueva factura".

## Por qué

Ronald aprobó la propuesta del diseño sin cambios ("Aprobado"). La propuesta busca que la impresión no se esconda ni se confunda con un comprobante válido.

## Consecuencias

- En la Fase 3, el botón se activa cuando el proveedor entregue el PDF; la historia "Vista previa de la factura" puede revisar esta parte.
