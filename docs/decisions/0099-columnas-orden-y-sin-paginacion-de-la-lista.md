# 0099 — Columnas, orden y sin paginación en la lista de clientes

- **Fecha:** 2026-11-26
- **Estado:** aceptada
- **Decidido por:** Ronald Cadiz
- **Referencias:** `odd/tasks/gestion-de-clientes.md` (S14, Decisión 12); [0088](0088-busqueda-de-clientes-en-el-navegador.md), [0089](0089-campos-de-busqueda-y-filtros-de-la-lista.md); tarea de Notion "T1 Register decisions as ADRs"

## Contexto

La lista de clientes tiene que mostrar suficiente información para reconocer a cada cliente (ADR 0086) sin saturar la pantalla. Había que decidir qué columnas se ven, cómo se ordenan las filas y si se pagina.

## Opciones consideradas

1. **Más columnas (dirección, municipio) y orden por clic en el encabezado** — a favor: más información y control para el usuario / en contra: tabla más ancha y más lógica de ordenamiento que probar.
2. **Columnas esenciales, orden fijo por razón social de la A a la Z y sin paginación** — a favor: tabla simple, fácil de leer y de probar / en contra: el usuario no puede cambiar el orden y la tabla crece con la lista.

## Decisión

La lista muestra razón social, documento, correo y provincia (el contacto se quitó, ADR 0102), más un botón "Editar". Las filas van ordenadas por razón social de la A a la Z, sin paginación.

## Por qué

En palabras de Ronald: se ve más simple, pero puede cambiar en el futuro.

## Consecuencias

- Los datos que no están en la tabla (dirección y municipio) se ven y se editan en el modal (ADR 0090).
- Sin paginación solo funciona con pocos clientes, igual que la búsqueda en el navegador (ADR 0088). Si la lista crece, hay que revisar las dos decisiones juntas.
- Agregar columnas u ordenamiento por encabezado más adelante no cambia la API: el orden y las columnas se resuelven en la página.
