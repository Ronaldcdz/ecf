# FacturaRD

[![Checks](https://github.com/Ronaldcdz/ecf/actions/workflows/checks.yml/badge.svg?branch=main)](https://github.com/Ronaldcdz/ecf/actions/workflows/checks.yml)

[Español](README.md) · **English**

A web app to issue and manage electronic tax receipts (e-CF) for the DGII, the tax authority of the Dominican Republic. Law 32-23 requires businesses to issue them; FacturaRD replaces a small business's Excel invoices.

**[Try the demo](https://ecf-rd.vercel.app)** (in Spanish): press "Entrar como demo", then "Entrar".

![Walkthrough: sign in with the demo account, create a tax credit invoice, preview it, issue it and get the Accepted status](docs/demo/recorrido.gif)

> This is a demo with simulated data. What you create is stored only in your browser and deleted after 7 days. Nothing is sent to the DGII and no invoice is valid for tax purposes.

## What it does

- **Invoices**: tax credit (31) and consumer (32), with lines, discounts, ITBIS (the Dominican VAT) and totals.
- **Preview** of the document, automatically saved draft, and printing with a "not valid" mark.
- **Status of each e-CF**: in process, accepted, conditionally accepted or rejected.
- **Invoice list** with filters and pagination.
- **Clients** with a business (RNC) or personal (cédula) ID, and **services** with their ITBIS rate.

## Screenshots

| Invoices | Clients |
|---|---|
| ![Invoice list on desktop, with filters, totals and statuses](docs/demo/facturas-escritorio.png) | ![Client list on desktop, with ID, email and province](docs/demo/clientes-escritorio.png) |

On a phone:

| Invoices | Accepted invoice | New invoice |
|---|---|---|
| ![Invoice list on a phone, as cards](docs/demo/facturas-movil.png) | ![Accepted invoice on a phone, with the document](docs/demo/factura-movil.png) | ![New invoice form on a phone](docs/demo/nueva-factura-movil.png) |

## Project status

The frontend is complete, with simulated data. The backend, the integration with an authorized e-CF provider and the PDF with a QR code are the next phase. Production is planned for March 1, 2027. See the [scope](docs/alcance.md) (in Spanish) for details.

## Architecture

| Part | Technology |
|---|---|
| `apps/web` | Nuxt, Vue 3, strict TypeScript, Nuxt UI, Tailwind CSS, Pinia |
| `packages/shared` | Zod schemas, types and totals calculation, shared with the future API |
| `apps/api` (next phase) | NestJS, PostgreSQL, TypeORM |
| Quality | Vitest, Playwright, ESLint, Prettier, GitHub Actions |

Components never request data directly: they go through a composable and a typed client. That is why the simulated data can be swapped for the API without rebuilding the screens.

<details>
<summary>Show the diagram</summary>

Dotted lines belong to the next phase. Labels are in Spanish.

![Container diagram: the Nuxt web app, the shared package and the future NestJS API with PostgreSQL and the e-CF provider](docs/arquitectura/contenedores.png)

</details>

## Technical decisions

Every decision is recorded in an ADR with the options considered and the reason. They are all in [`docs/decisions/`](docs/decisions/), in Spanish; these are some of them:

| Decision | Reason |
|---|---|
| [Totals are calculated in `packages/shared`](docs/decisions/0138-calculo-de-totales-en-shared.md) | The form shows the summary and issuing recalculates it with the same code (in the demo today, in the API later) |
| [Demo data lives in the browser](docs/decisions/0225-datos-de-la-demo-en-localstorage.md) | In server memory, 6 of 11 test visits lost the invoice they had just created |
| [A layer only uses another layer's public composables](docs/decisions/0153-facturas-usa-los-composables-de-clientes-y-servicios.md) | Invoices reuse clients and services without depending on their internal files |
| [Printed pages carry a "not valid" mark](docs/decisions/0201-imprimir-activo-con-marca-de-no-valido.md) | Printing works without the paper being mistaken for a real tax receipt |
| [The mobile Lighthouse goal was adjusted with data](docs/decisions/0230-meta-de-lighthouse-ajustada.md) | What is missing depends on the server sending the list already rendered |

## Quality

- **Over 1,000 unit tests** and **over 200 browser tests** with Playwright.
- GitHub Actions runs lint, type checks and tests on every push, and the Chromium tests on every PR.
- Tax rules cite their source in the [DGII documentation](docs/dgii/) and have tests.

Lighthouse performance of the published version, measured on December 23, 2026 (median of five runs). Accessibility, best practices and SEO score 100 on the three screens.

| Screen | Mobile | Desktop |
|---|---|---|
| Login | 94 | 100 |
| New invoice | 75 | 95 |
| Invoices | 69 | 97 |

On mobile, Invoices and New invoice stay below 90. For Invoices, one cause is that the data lives in the browser, so the server cannot send the list already rendered; both will be measured again with the API. [Measurement details](docs/lighthouse.md) (in Spanish).

## Use of AI

I make the decisions: scope, architecture, data model, design and rules. [Claude Code](https://claude.com/claude-code) writes the code from them. [ADR 0002](docs/decisions/0002-rol-de-claude-code.md) explains how the work is split; the ADRs and the tests are the evidence.

## Run it locally

You need [Bun](https://bun.sh) 1.5 and Node 26.

```bash
bun install
bun run --filter '@ecf/web' dev
```

Open `http://localhost:3000`.

The first time, install the browser for the tests:

```bash
(cd apps/web && bunx playwright install chromium)
```

To run the checks:

```bash
bun run lint
bun run typecheck
bun run test
bun run test:e2e --project=chromium
```

## Author

Ronald Cadiz · [GitHub](https://github.com/Ronaldcdz)
