# 0152 — Una línea escrita a mano es "Servicio" por defecto, y se puede cambiar a "Bien"

- **Fecha:** 2026-12-04
- **Estado:** aceptada
- **Decidido por:** Ronald Cadiz
- **Referencias:** `odd/tasks/crear-factura-31-32.md` (S4, L7); tarea de Notion "T4 Invoice schema in packages/shared + tests"; `docs/dgii/formato-e-cf-v1.0.pdf` campo 9 `<IndicadorBienoServicio>`, p. 36; [0048](0048-lineas-del-catalogo-o-texto-libre.md); [0121](0121-campos-obligatorios-del-servicio.md); [0132](0132-bien-o-servicio-y-tasa-sin-valor-inicial.md)

## Contexto

El ADR 0048 decía que toda línea lleva `IndicadorBienoServicio = 2` (Servicio), porque el negocio vende servicios. Después, la historia de Servicios hizo obligatorio elegir Bien o Servicio en cada servicio del catálogo (ADR 0121), porque el campo 9 es obligatorio en el e-CF 31 y 32. Una línea elegida del catálogo ya trae ese dato; faltaba decidir qué pasa con una línea escrita a mano.

## Opciones consideradas

1. **Siempre Servicio** — a favor: no hay campo nuevo / en contra: un bien escrito a mano se declara mal en el e-CF y en el catálogo.
2. **Selector en la línea, sin valor inicial** — a favor: el dato siempre es correcto / en contra: un campo más por línea que hay que llenar siempre.
3. **Servicio por defecto, editable** — a favor: cubre el caso normal sin un clic extra, y permite declarar un bien / en contra: un control más, y un valor por defecto puede quedarse sin revisar.

## Decisión

Una línea escrita a mano empieza como "Servicio" y un control pequeño permite cambiarla a "Bien". Una línea del catálogo usa el dato del servicio. Este ADR sustituye la consecuencia del ADR 0048 que fijaba siempre el valor 2.

## Por qué

En palabras de Ronald: "Por la flexibilidad."

## Consecuencias

- El esquema de la factura pone `servicio` cuando la línea no envía el dato.
- El diseño aprobado (canvas versión 119) no tiene este control: antes de programar el editor de líneas (T8), se agrega al tablero y Ronald lo aprueba (ADR 0023).
- Una línea escrita a mano que se guarda en el catálogo (ADR 0144) se guarda con el valor elegido.
