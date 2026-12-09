# Listado de facturas con filtros y paginación

Objective: list emitted invoices in the `facturas` layer with server-side filters and pagination, over the mock routes.
Branch: `feat/listado-de-facturas` · Delivery: one PR for the story · Test runners: Vitest (`bun run test`) and Playwright (`bun run test:e2e`).
Notion story: "Listado de facturas con filtros y paginación" (Fase 2 · Facturación y estados).

## Specs

- **S1** — Story criterion, verbatim from Notion: "Filtros por fecha, cliente, tipo y estado".
- **S2** — Story criterion, verbatim: "Paginación".
- **S3** — Story criterion, verbatim: "Tabla en escritorio y tarjetas en móvil".
- **S4** — Filtering and pagination run on the server: the page sends filters and page as query params; the response carries one page, the filtered total and the unfiltered total. Query and response schemas live in `packages/shared` (Decision 1). Each list item is a summary (id, e-NCF, tipo, fecha, cliente name, total, estado); the full invoice comes from `GET /api/facturas/:id` (Decision 17, "Resumen"). ADRs 0158, 0179.
- **S5** — Numbered pages with UPagination; the page number is in the URL (Decision 2). 10 invoices per page, fixed (Decision 3). ADRs 0159, 0160, 0177.
- **S6** — Every emitted invoice has an estado, one of the four DGII states: "e-CF aceptado", "e-CF aceptado condicional", "e-CF rechazado", "e-CF en proceso" (`docs/dgii/informe-tecnico-e-cf-v1.0.pdf`, p. 15) (Decision 4). A newly emitted invoice is "en proceso"; changes of state belong to the story "Estado de cada e-CF" (Decision 15). ADRs 0161, 0172, 0176.
- **S7** — Date filter on fecha de emisión: shortcuts Hoy, Esta semana, Este mes, Mes pasado, plus "Personalizado" with a from–to range (Decision 5). Without filters the list shows all invoices, newest first (Decision 6). Assumption: weeks start on Monday and dates use the America/Santo_Domingo time zone. ADRs 0162, 0163, 0175.
- **S8** — Cliente filter: a searchable select of clients; filters by client id (Decision 7). ADR 0164.
- **S9** — Tipo (31, 32) and estado filters accept several values; empty means all (Decision 8). ADR 0165.
- **S10** — Filters live in the URL with the page (Decision 9) and apply at once, going back to page 1 (Decision 10). ADRs 0166, 0167, 0174.
- **S11** — Desktop table columns: e-NCF, fecha, cliente, total, estado (Decision 11). The whole row opens `/facturas/[id]`, by click or Enter; no edit action, because corrections are made only through notas de crédito o débito (`docs/dgii/informe-tecnico-e-cf-v1.0.pdf`, p. 17) (Decision 12). ADRs 0168, 0169.
- **S12** — Mobile card: cliente and total on top; e-NCF, fecha and the estado badge below (Decision 13). ADRs 0170, 0178.
- **S13** — Two empty states: no invoices at all → "Aún no tienes facturas" with "Nueva factura"; no results → "Ninguna factura coincide con los filtros" with "Limpiar filtros" (Decision 14). Loading skeletons and an error alert with "Reintentar", as in clientes and servicios. ADR 0171.
- **S14** — The mock seeds 25 invoices dated relative to today, covering both types, the four estados and several clients (Decision 16). ADR 0173.

## Tasks

| ID | Task | Specs | Est. | Depends | Route | Status | Commit |
|---|---|---|---|---|---|---|---|
| T1 | Register decisions as ADRs | S4–S14 | 60 min | — | inline | done (ADRs 0158–0173; native review approved, low risk) | 0825678 |
| T2 | Design the invoice list (filters, table, cards, states) in Claude Design | S3, S7–S13 | 60 min | T1 | inline | done ([canvas](https://claude.ai/artifact/3g7JXRsoMDMz3JG8vZAunZ) v122 approved; ADRs 0174–0178) | |
| T3 | Estado field, list query and list response schemas in `packages/shared` + tests | S4–S6, S9 | 90 min | T1 | inline | done | 910fcfa, 393a130 |
| T4 | Mock `GET /api/facturas`: filters, sort, pages, 25 seed invoices, "en proceso" on emit + tests | S4–S7, S9, S14 | 120 min | T3 | inline | done | f9a2c96 |
| T5 | `useFacturas` list + filters ↔ URL query and date shortcuts + tests | S5, S7, S10 | 90 min | T3, T4 | inline | pending | |
| T6 | List page: table, mobile cards, pagination, loading/empty/error states + E2E | S2, S3, S5, S11–S13 | 120 min | T2, T5 | inline | pending | |
| T7 | Filter bar: date shortcuts and range, cliente, tipo, estado, "Limpiar filtros" + E2E | S1, S7–S10 | 120 min | T6 | inline | pending | |

## Log

- **L1** (2026-12-08) — User request: `/hoy` with no tasks for the week. Full E2E passed (471) and PR #7 was opened, then merged at the user's request ("Hazle merge"). Next story chosen: "Listado de facturas". Decisions 1–16 were taken one at a time in the conversation: 1 "En el servidor"; 2 "Páginas numeradas"; 3 "10 fijas"; 4 "Añadir el estado aquí"; 5 "Atajos + rango"; 6 "Todas"; 7 "Elegir un cliente"; 8 "Varios"; 9 "Sí, en la URL"; 10 "Al instante"; 11 "Ninguna" (no columns beyond e-NCF, fecha, cliente, total, estado); 12 "1" (whole row); 13 "1" (cliente and total on top); 14 "1" (two empty states); 15 "1" (always "en proceso"); 16 "1" (25 invoices). The user asked "Hay una opción de editar que estará en esa tabla?"; answered no, citing `docs/dgii/informe-tecnico-e-cf-v1.0.pdf` p. 17. Document and tasks approved: "Sí". Notion tasks T1–T7 created under the story with their blockers.
- **L2** (2026-12-08, T1) — The user gave a reason for every decision, in Spanish. Decision 7's reason ("Sencillo, ya después le podremos añadir que se pueda escribir en el dropdown") did not match the option (a select that already searches); asked, and the user chose "1": a searchable select now. 16 ADRs written (0158–0173), one per decision, each spec links its ADR; ADR 0164 records the clarification.
- **L3** (2026-12-08, T1) — User approved the commit: "Sí". Native review of e2bb392..0825678: risk low (non_executable_only); the provider refused a lens selection for a low-risk candidate, so it ran without lenses, approved and acknowledged. The next review base is 0825678.
- **L4** (2026-12-08, T2) — Boards added to the canvas "FacturaRD — Layout" (version 122): desktop dark (list, filtered, date menu open, estado menu open, loading, no invoices, no results, load error), desktop light (list, date menu open) and mobile dark and light (cards, filters panel). User approved without changes: "Aprovado". New design decisions recorded: filter bar of four buttons with their value and "Limpiar filtros" when active (ADR 0174); date menu with shortcuts and a calendar (ADR 0175); estado badge colors success/warning/error/info, labels without the "e-CF" prefix (ADR 0176); pagination footer "Mostrando 1–10 de 25", hidden with one page, and "Página 1 de 3" on mobile (ADR 0177); mobile "Filtros" button with a count opening a bottom panel, footer "Limpiar filtros" and "Ver N facturas" (ADR 0178). Also approved: "Aún no tienes facturas" body "Emite tu primera factura de crédito fiscal o de consumo y aparecerá aquí.", no-results body "Prueba con otro periodo, cliente o estado.", error "No se pudieron cargar las facturas".
- **L5** (2026-12-09, T3) — Decision 17 asked before the response schema: list item "Resumen" or full invoice; the user chose "Resumen", reason: "Porque de esta forma sobrecargamos menos al frontend" (ADR 0179). RED observed (`./listado` missing), then GREEN: `estado.ts` (four DGII states, informe técnico p. 15), `listado.ts` (tolerant query schema, summary item, list response), `status` on `invoiceSchema`. The mock store sets `status: 'en-proceso'` and the web fixture carries it so the branch typechecks; T4 tests that behavior. lint, typecheck and test pass (shared 298, web 512). Commit pending the user's review.
- **L6** (2026-12-09, T3) — User approved both commits: "Sí" (910fcfa, 393a130). Assess 0825678..HEAD: medium, under_budget; reviewed anyway ("Always review"). Consent granted; lenses readability and reliability; approved and acknowledged (lineage review-a8adadd8be822229). The next review base is 393a130. T3 done in Notion (27 min).
- **L7** (2026-12-09, T4) — RED observed (`./facturas-seed` missing), then GREEN: `facturas-seed.ts` (25 invoices from `today`, offsets 0–360 days so every date shortcut finds invoices, both types, four estados, 10 clients plus 32 without client), `facturasStore.list` (shared query schema, inclusive dates, newest first with the last emitted first on the same day, 10 per page, a page after the last is empty with the totals kept), seeds go through `invoiceInputSchema` and are numbered oldest first, new invoices are "en-proceso", route `GET /api/facturas`. lint, typecheck, test pass (shared 298, web 538); facturas E2E 75 passed. Commit pending the user's review.
- **L8** (2026-12-09, T4) — User approved the commit: "Sí" (f9a2c96). Assess 393a130..HEAD: medium, under_budget; reviewed anyway. Consent granted; lenses readability and reliability; approved and acknowledged (lineage review-419fea55656b5bff). The next review base is f9a2c96. T4 done in Notion (52 min).
