# 0153 — La layer facturas usa `useClientes` y `useServicios`

- **Fecha:** 2026-12-04
- **Estado:** aceptada
- **Decidido por:** Ronald Cadiz
- **Referencias:** `odd/tasks/crear-factura-31-32.md` (S1, S4, L10); tarea de Notion "T7 Nueva factura form: header fields and states"; [0044](0044-layers-vacias-desde-el-layout.md); [0117](0117-la-lista-se-actualiza-con-la-respuesta-del-guardado.md)

## Contexto

El formulario "Nueva factura" necesita la lista de clientes para elegir el comprador y el catálogo de servicios para agregar líneas. Esas listas, con su carga y su estado, viven en las layers `clientes` y `servicios`. CLAUDE.md decía: "Una layer no importa archivos internos de otra; solo usa lo que expone `base`". Ningún ADR cubría este caso.

## Opciones consideradas

1. **Usar `useClientes` y `useServicios`** — a favor: no se duplica nada y se reutiliza la lista ya cargada (`useState`) / en contra: facturas depende de dos layers y la regla de CLAUDE.md debe cambiar.
2. **Mover esos composables a `base`** — a favor: cumple la regla tal como estaba / en contra: `base` deja de ser solo diseño y layout, y las layers clientes y servicios pierden parte de su código.
3. **Un cliente propio de solo lectura en facturas** — a favor: las layers siguen independientes / en contra: duplica la carga y el estado, y un servicio creado al emitir no aparece en la lista compartida hasta recargarla.

## Decisión

La layer facturas usa los composables públicos `useClientes()` y `useServicios()`, que Nuxt auto-importa. Sigue sin importar archivos internos de otra layer (componentes, `create-*.ts`, clientes API).

## Por qué

En palabras de Ronald: "Porque esos servicios ya están listos."

## Consecuencias

- CLAUDE.md cambia la regla: una layer usa lo que expone `base` y los composables públicos (`use*`) de otras layers, nunca sus archivos internos.
- Los servicios que el mock crea al emitir (ADR 0144) aparecen en el catálogo la próxima vez que se carga la lista.
