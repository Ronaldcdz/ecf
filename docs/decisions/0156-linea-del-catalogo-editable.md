# 0156 — Una línea elegida del catálogo se puede editar en la factura

- **Fecha:** 2026-12-04
- **Estado:** aceptada
- **Decidido por:** Ronald Cadiz
- **Referencias:** `odd/tasks/crear-factura-31-32.md` (S1, S4, L12); tarea de Notion "T8 Lines editor and totals panel"; [0048](0048-lineas-del-catalogo-o-texto-libre.md); [0144](0144-guardar-en-catalogo-al-emitir.md)

## Contexto

Al elegir un servicio del catálogo, la línea se llena con su nombre, precio y tasa de ITBIS. El ADR 0048 no decía si esos datos se pueden cambiar en la línea, y el diseño aprobado no lo resuelve porque sus campos son estáticos. En un negocio real es común cobrar un precio especial o precisar el nombre en una factura concreta.

## Opciones consideradas

1. **Bloqueados** — a favor: los datos siempre coinciden con el catálogo / en contra: para un precio puntual hay que escribir la línea a mano o cambiar el catálogo para todos.
2. **Editables en la línea** — a favor: precio o nombre puntual sin salir de la factura; el catálogo no cambia y la línea sigue enlazada al servicio del que salió / en contra: la línea puede no coincidir con el servicio que dice venir.
3. **Editar la suelta del catálogo** — a favor: el enlace siempre es fiel / en contra: un ajuste pequeño convierte la línea en escrita a mano, le aparece "Guardar en el catálogo" y el catálogo puede terminar con servicios duplicados.

## Decisión

Nombre, precio y tasa de ITBIS de una línea del catálogo se pueden editar solo en esa factura. La línea sigue enlazada al servicio (`serviceId`) y el catálogo no cambia. El control Servicio/Bien y "Guardar en el catálogo" siguen siendo solo de las líneas escritas a mano (ADRs 0144, 0152).

## Por qué

Ronald pidió la recomendación de Claude antes de elegir y la adoptó con su razón: "Esa misma con esa misma razón." La razón: es lo que pasa en un negocio real; el ADR 0048 ya dice que cada línea guarda su propia copia y el servicio es solo su origen, así que el e-CF no se afecta; y soltar el enlace con cada ajuste podría duplicar servicios en el catálogo.

## Consecuencias

- Lo que se emite es la copia de la línea. Un informe por servicio puede mostrar precios distintos al del catálogo, lo cual refleja lo que se cobró.
