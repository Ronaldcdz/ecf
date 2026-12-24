# FacturaRD

[![Checks](https://github.com/Ronaldcdz/ecf/actions/workflows/checks.yml/badge.svg?branch=main)](https://github.com/Ronaldcdz/ecf/actions/workflows/checks.yml)

**Español** · [English](README.en.md)

Aplicación web para emitir y gestionar comprobantes fiscales electrónicos (e-CF) de la DGII, en República Dominicana. La Ley 32-23 obliga a los negocios a emitirlos; FacturaRD reemplaza las facturas en Excel de un negocio pequeño.

**[Probar la demo](https://ecf-rd.vercel.app)**: pulsa «Entrar como demo» y luego «Entrar».

![Recorrido: entrar con la cuenta demo, crear una factura de crédito fiscal, ver la vista previa, emitirla y recibir el estado Aceptado](docs/demo/recorrido.gif)

> Es una demo con datos simulados. Lo que crees se guarda solo en tu navegador y se borra a los 7 días. Nada se envía a la DGII y ninguna factura tiene validez fiscal.

## Qué hace

- **Facturas** de crédito fiscal (31) y de consumo (32), con líneas, descuentos, ITBIS y totales.
- **Vista previa** del documento, borrador guardado automáticamente e impresión con marca de no válido.
- **Estado de cada e-CF**: en proceso, aceptado, aceptado condicional o rechazado.
- **Listado** de facturas con filtros y paginación.
- **Clientes** con RNC o cédula y **servicios** con su tasa de ITBIS.

## Capturas

| Facturas | Clientes |
|---|---|
| ![Listado de facturas en escritorio, con filtros, totales y estados](docs/demo/facturas-escritorio.png) | ![Listado de clientes en escritorio, con documento, correo y provincia](docs/demo/clientes-escritorio.png) |

En el teléfono:

| Facturas | Factura aceptada | Nueva factura |
|---|---|---|
| ![Listado de facturas en el teléfono, en tarjetas](docs/demo/facturas-movil.png) | ![Factura aceptada en el teléfono, con el documento](docs/demo/factura-movil.png) | ![Formulario de nueva factura en el teléfono](docs/demo/nueva-factura-movil.png) |

## Estado del proyecto

El frontend está completo con datos simulados. El backend, la integración con un proveedor autorizado de e-CF y el PDF con código QR son la siguiente fase. La salida a producción está prevista para el 1 de marzo de 2027. Más detalle en el [alcance](docs/alcance.md).

## Arquitectura

| Parte | Tecnología |
|---|---|
| `apps/web` | Nuxt, Vue 3, TypeScript estricto, Nuxt UI, Tailwind CSS, Pinia |
| `packages/shared` | Esquemas Zod, tipos y cálculo de totales, compartidos con la futura API |
| `apps/api` (siguiente fase) | NestJS, PostgreSQL, TypeORM |
| Calidad | Vitest, Playwright, ESLint, Prettier, GitHub Actions |

Los componentes nunca piden datos directamente: pasan por un composable y un cliente tipado. Por eso los datos simulados se pueden cambiar por la API sin rehacer las pantallas.

<details>
<summary>Ver el diagrama</summary>

Las líneas punteadas son de la siguiente fase.

![Diagrama de contenedores: la web en Nuxt, el paquete compartido y la futura API en NestJS con PostgreSQL y el proveedor de e-CF](docs/arquitectura/contenedores.png)

</details>

## Decisiones técnicas

Cada decisión queda en un ADR con las opciones consideradas y su porqué. Están todas en [`docs/decisions/`](docs/decisions/); estas son algunas:

| Decisión | Motivo |
|---|---|
| [El cálculo de totales vive en `packages/shared`](docs/decisions/0138-calculo-de-totales-en-shared.md) | El formulario muestra el resumen y, al emitir, se recalcula con el mismo código (hoy en la demo, después en la API) |
| [Los datos de la demo viven en el navegador](docs/decisions/0225-datos-de-la-demo-en-localstorage.md) | En memoria del servidor, 6 de 11 visitas de prueba perdieron la factura recién creada |
| [Una layer solo usa los composables públicos de otra](docs/decisions/0153-facturas-usa-los-composables-de-clientes-y-servicios.md) | Facturas reutiliza clientes y servicios sin depender de sus archivos internos |
| [Imprimir lleva una marca de no válido](docs/decisions/0201-imprimir-activo-con-marca-de-no-valido.md) | Se puede imprimir sin que el papel se confunda con un comprobante fiscal |
| [La meta de Lighthouse en móvil se ajustó con datos](docs/decisions/0230-meta-de-lighthouse-ajustada.md) | Lo que falta depende de que el servidor envíe la lista ya dibujada |

## Calidad

- **Más de 1,000 tests unitarios** y **más de 200 pruebas de navegador** con Playwright.
- GitHub Actions ejecuta lint, tipos y tests en cada push, y las pruebas en Chromium en cada PR.
- Las reglas fiscales citan su fuente en la [documentación de la DGII](docs/dgii/) y tienen tests.

Rendimiento en Lighthouse de la versión publicada, medido el 23 de diciembre de 2026 (mediana de cinco pasadas). Accesibilidad, buenas prácticas y SEO dan 100 en las tres pantallas.

| Pantalla | Móvil | Escritorio |
|---|---|---|
| Login | 94 | 100 |
| Nueva factura | 75 | 95 |
| Facturas | 69 | 97 |

En móvil, Facturas y Nueva factura quedan por debajo de 90. En Facturas influye que los datos están en el navegador y el servidor no puede enviar la lista ya dibujada; se volverán a medir con la API. [Detalle de las mediciones](docs/lighthouse.md).

## Uso de IA

Yo tomo las decisiones: alcance, arquitectura, modelo de datos, diseño y reglas. [Claude Code](https://claude.com/claude-code) escribe el código a partir de ellas. El reparto está explicado en el [ADR 0002](docs/decisions/0002-rol-de-claude-code.md); los ADR y los tests son la evidencia.

## Ejecutarlo en local

Necesitas [Bun](https://bun.sh) 1.5 y Node 26.

```bash
bun install
bun run --filter '@ecf/web' dev
```

Abre `http://localhost:3000`.

La primera vez, instala el navegador de las pruebas:

```bash
(cd apps/web && bunx playwright install chromium)
```

Para las comprobaciones:

```bash
bun run lint
bun run typecheck
bun run test
bun run test:e2e --project=chromium
```

## Autor

Ronald Cadiz · [GitHub](https://github.com/Ronaldcdz)
