# Gestión de servicios con tasa de ITBIS

Objective: list, create and edit services in the `servicios` layer, with a typed API client over mock routes.
Branch: `feat/gestion-de-servicios` · Delivery: one PR for the story · Test runners: Vitest (`bun run test`) and Playwright (`bun run test:e2e`).
Notion story: "Gestión de servicios con tasa de ITBIS" (Fase 1 · Base del sistema).

## Specs

- **S1** — Story criterion, verbatim from Notion: "Listar, crear y editar servicios".
- **S2** — Story criterion, verbatim: "Tasa de ITBIS por servicio".
- **S3** — Story criterion, verbatim: "Esquema compartido en packages/shared".
- **S4** — Service fields (Decision 1, e-CF item fields 8–12 and 25, `docs/dgii/formato-e-cf-v1.0.pdf` pp. 35–36 and 40): nombre (max 80), bien o servicio, precio unitario, tasa de ITBIS, descripción adicional (max 1000) and unidad de medida. No internal item code (Decision 7). ADRs 0120, 0127.
- **S5** — Required fields: nombre, bien o servicio, precio unitario and tasa de ITBIS. Descripción adicional and unidad de medida are optional (Decision 1). Bien o servicio is required because DGII field 9 `<IndicadorBienoServicio>` is mandatory for e-CF 31–34 (p. 36; Decision 1b). ADR 0121.
- **S6** — The price is stored without ITBIS; the invoice adds the tax (Decision 2). This matches `<IndicadorMontoGravado>` = 0, p. 7. The price is ≥ 0 and at most RD$999,999,999.99 (ADR 0136), with at most 2 decimals (Decision 9; DGII field 25 `<PrecioUnitarioItem>` allows ≥ 0 with 4 decimals, p. 40). ADRs 0122, 0129.
- **S7** — Allowed rates are the DGII `<IndicadorFacturacion>` codes 1 = ITBIS 18 %, 2 = ITBIS 16 %, 3 = ITBIS 0 %, 4 = Exento (p. 35). The app stores the code, not the percentage. Code 0 (No facturable) is not offered (Decision 3). ADR 0123.
- **S8** — Unidad de medida uses the full Tabla IV, stored in `packages/shared` citing `docs/dgii/formato-e-cf-v1.0.pdf` pp. 85–87, shown in a searchable dropdown (Decision 4). ADR 0124.
- **S9** — Create and edit happen in a `UModal` over the list (Decision 5). ADR 0125.
- **S10** — No removal of services in this story (Decision 6). ADR 0126.
- **S11** — Repeated names are allowed (Decision 8). ADR 0128.
- **S12** — List columns: nombre, bien o servicio, precio and tasa de ITBIS, plus an "Editar" button. The search runs in the browser and matches nombre and descripción. Rows sorted by nombre, A to Z. No pagination, no filters (Decision 10). ADR 0130.
- **S13** — Mock API in `apps/web/server/api/servicios/`: `GET /api/servicios`, `POST /api/servicios`, `PUT /api/servicios/:id`. One Zod schema for create and update. Data in memory, seeded with 20 sample services covering the four rates; edits are lost when the dev server restarts. The three routes wait 600 ms. The rules live in `apps/web/server/utils/servicios-store.ts` (Decision 11, same as clientes). ADR 0131.
- **S14** — Every view handles loading, empty, error and success states (CLAUDE.md).
- **S15** — The list and the modal are designed in Claude Design and approved before code (ADR 0023).

## Tasks

| ID | Task | Specs | Est. | Depends | Route | Status | Commit |
|---|---|---|---|---|---|---|---|
| T1 | Register decisions as ADRs | S4–S13 | 60 min | — | inline | done (ADRs 0120–0131; native review approved, low risk) | 85c2d58 |
| T2 | Design the service list and the create/edit modal in Claude Design | S9, S12, S14, S15 | 60 min | T1 | inline | done ([canvas](https://claude.ai/artifact/3g7JXRsoMDMz3JG8vZAunZ) v108 approved; ADRs 0132–0135) | 07f15f1 |
| T3 | Service schema and ITBIS rates in `packages/shared` + tests | S3–S7, S11 | 90 min | T1 | inline | done (RED → GREEN, 59 tests; two follow-up reviews approved, their advisory findings fixed) | 11228df, 4a7e0ee, 2b2f123 |
| T4 | Tabla IV (units of measure) in `packages/shared` + tests | S8 | 60 min | T1 | inline | done (RED → GREEN; 62 units, schema accepts only table codes) | eb678d8 |
| T5 | Mock routes `/api/servicios` + 20 seed services + tests | S13 | 90 min | T3, T4 | inline | done (RED → GREEN, 22 tests; dev-server smoke OK) | pending commit |
| T6 | `useServicios` composable + tests | S1 | 60 min | T3, T5 | inline | pending | |
| T7 | List page: table, search, loading/empty/error states + E2E | S1, S12, S14 | 120 min | T2, T6 | inline | pending | |
| T8 | Create/edit modal: form, dropdowns, errors + E2E | S1, S2, S5–S9 | 120 min | T2, T6, T7 | inline | pending | |

## Log

- **L1** (2026-12-03) — User request: `/hoy` with no tasks for the week; next story "Gestión de servicios con tasa de ITBIS". Decisions 1–11 were taken one at a time in the conversation. Decision 1: "C pero que los campos del A sean obligatorios para mantener todo lo más sencillo posible". Decision 1b: "A para seguirlo como lo tiene la DGII". Decision 2: "A para que se calcule al final es lo más sencillo e intuitivo". Decision 3: "A para hacerlo igual que en la DGII". Decision 4: "A para que sean igual". Decision 5: "A para seguir la misma estructura". Decision 6: "A no lo hace por ahora para ser homogeneos". Decision 7 (after asking for a recommendation): "Dale con la C". Decision 8: "B porque es raro que pueda pasar". Decision 9 (after asking for a recommendation): "Dale" (option C). Decision 10: "A para hacerlo igual ya después se puede agregar sencillo". Decision 11: "A, lo mismo". Document and tasks approved: "Procede".
- **L2** (2026-12-03, T1) — 12 ADRs written (0120–0131), one per decision, each spec links its ADR. ADRs 0127 and 0129 record that the user asked for a recommendation and accepted it. User approved the commit: "Aprovado". Native review of 60a80e5..85c2d58: risk low (non_executable_only), approved and acknowledged; the next review base is 85c2d58.
- **L3** (2026-12-03, T2) — Boards added to the canvas "FacturaRD — Layout" (version 108), built from the approved clientes boards: list (loading, no services, no results, load error, saved toast), modal (new, validation errors, edit with the unidad de medida dropdown open), dark and light, and mobile cards and modal. User approved without changes: "AProvado". New design decisions recorded: bien o servicio as a two-option radio group and tasa as a dropdown, both with no initial value (ADR 0132); price field with an RD$ prefix, right aligned, help "El ITBIS se suma al facturar.", label and column "Precio sin ITBIS" (ADR 0133); description as a gray second line under the name in the list (ADR 0134); mobile cards with name and price on top, type and "ITBIS 18 %" below (ADR 0135). Also approved: counters 0/80 and 0/1000 and the error texts "Escribe el nombre del servicio.", "Elige si es un bien o un servicio.", "Elige la tasa de ITBIS.", "Usa como máximo 2 decimales.".
- **L4** (2026-12-03, T3) — Service schema built test first (53 tests RED → GREEN). Choices shown for review and approved with the commit ("APROVADO"): bien o servicio stored as the word with `DGII_ITEM_TYPE_CODE` for the XML; extra UI texts "Escribe el precio.", "El precio no puede ser negativo.", the max-length texts and "Elige una unidad de medida válida."; unit of measure any positive whole number until T4. Native review of 07f15f1..11228df (medium, lenses readability and reliability, consent granted): approved with 5 advisory findings (R2-001, R2-002, R3-001, R3-002, R3-003). User chose "A": fix all now with a price cap of RD$999,999,999.99 (ADR 0136). Fixes test first: cap and wrong-type description tests RED, then GREEN (58 tests).
- **L5** (2026-12-03, T3) — Native review of 11228df..487e765 (medium, readability and reliability, consent granted): approved with 3 advisory findings. User chose to fix them now ("Sí"). The cap message is built from `UNIT_PRICE_MAX` (R2-001); the two comments on the safe price range now agree (R2-002); a price over the cap with 3 decimals shows only the cap message, pinned by a new test, RED then GREEN (R3-001).
- **L6** (2026-12-03, T4) — Tabla IV copied whole from `docs/dgii/formato-e-cf-v1.0.pdf` pp. 85–87: 62 units, codes 1–62, abbreviations and names exactly as printed ("kWh", "Galones", code 29 "Millones de Unidades Térmicas"). `unitOfMeasure` now accepts only a table code; any other number gets "Elige una unidad de medida válida.". Tests first: the new table tests and code 63 RED, then GREEN.
- **L7** (2026-12-03, T5) — Mock routes built on the clientes pattern: `servicios-store.ts` (list A–Z, create 201, update 200, 400 `{ campo: [mensajes] }`, 404 "No existe ese servicio." before checking the body, no duplicate check per ADR 0128), `servicios-seed.ts` (20 invented services covering the four rates, bienes and servicios, with and without description and unit), `servicios-delay.ts` (600 ms), and the three route files. Tests first: 22 store and delay tests RED (modules missing), then GREEN. Dev-server smoke: GET 20 sorted, POST 201, POST invalid 400, PUT unknown id 404. Notion fix: T4's time and commit had been written on T1's page by mistake; T1 restored (33 min, 85c2d58) and T4 set.
