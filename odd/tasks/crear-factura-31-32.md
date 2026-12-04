# Crear factura 31/32 con líneas, ITBIS y totales

Objective: create and emit e-CF 31 and 32 invoices from the `facturas` layer, with totals computed in `packages/shared`, a mock API that assigns the e-NCF, an emitted-invoice page and a local draft.
Branch: `feat/crear-factura-31-32` · Delivery: one PR for the story · Test runners: Vitest (`bun run test`) and Playwright (`bun run test:e2e`).
Notion story: "Crear factura 31/32 con líneas, ITBIS y totales" (Fase 2 · Facturación y estados).

## Specs

- **S1** — Story criterion, verbatim from Notion: "Elegir tipo, cliente y agregar o quitar líneas de servicios".
- **S2** — Story criterion, verbatim: "Cálculo de subtotal, ITBIS y total (lógica escrita por Ronald, con tests)". Claude writes the code following Ronald's decisions (ADR 0002 supersedes "escrita por Ronald").
- **S3** — Story criterion, verbatim: "Validación completa antes de enviar".
- **S4** — The form follows the approved design and ADRs 0047–0058: type dropdown on top (0047, 0058), lines from the catalog or free text (0048), buyer visible on 32 and required from RD$250,000 (0049), payment type and one optional payment method (0050), totals in a fixed side panel with the "Emitir" button (0051), changing type keeps the data (0052), prices without ITBIS (0053), income type visible with 01 by default (0054), a typed line is "Servicio" by default and can change to "Bien" (0152), no e-NCF until emitted (0055), per-line discount behind a switch (0056), no withholdings (0057).
- **S5** — "Emitir" sends the invoice; on success the app navigates to `/facturas/[id]`, a simple emitted-invoice page with the e-NCF, the sequence expiry date (31 only), buyer, lines and totals (Decision 1). The "Vista previa" story extends this page; the printable PDF with QR is Phase 3 (`docs/alcance.md`).
- **S6** — Totals are pure functions in `packages/shared`, used by the form and later by the API (Decision 2).
- **S7** — Money is computed in integer cents and quantities in integer hundredths; values are converted at the edges (Decision 3). Rounding: 2 decimals, third decimal ≥ 5 rounds up (`docs/dgii/informe-tecnico-e-cf-v1.0.pdf` §13). ITBIS per rate: `TotalITBISn = MontoGravadoIn × tasa` on the taxed total of each rate, not per line (`docs/dgii/formato-e-cf-v1.0.pdf` fields 100–102, p. 21). Line amount = price × quantity − discount (ADR 0056; Formato p. 44).
- **S8** — `FechaEmision` defaults to today and is editable (Decision 4). It cannot be in the future; no minimum yet (Decision 5). "Today" is computed in `America/Santo_Domingo`. Format rule: Formato field 37, p. 11.
- **S9** — Quantity: > 0 with at most 2 decimals (Decision 6; Formato field 11, p. 36). Price × quantity of a line is at most RD$999,999,999.99 (T4 decision; ADR 0151).
- **S10** — At most 100 lines on both 31 and 32 (Decision 7). Formato p. 35 says "Se pueden incluir hasta 100 repeticiones", while its footnote 48 gives 1,000 / 10,000 lines for e-CF 32; the lower value satisfies both readings.
- **S11** — A free-text line can be marked "guardar en el catálogo". Marked lines become services only when the invoice is emitted, in the same request: `POST /api/facturas` carries a `saveToCatalog` flag per line, and the mock creates services and invoice together (Decision 8).
- **S12** — The form autosaves a draft in `localStorage`, one key per user id; logging out deletes it (Decisions 9–11). Leaving the page with changes opens a modal: "Salir y conservar borrador", "Descartar borrador", "Seguir editando". Closing the tab shows no prompt (the draft is already saved). The draft stores the client id (reloaded on restore) and the line values as typed (ADR 0048 copies the service into the line).
- **S13** — Opening "Nueva factura" with a saved draft asks first: continue the draft or start a new one; starting new deletes the draft (Decision 12).
- **S14** — Mock API in `apps/web/server/api/facturas/`: `POST /api/facturas` and `GET /api/facturas/:id`, same pattern as clientes and servicios (in-memory store in `apps/web/server/utils/`, 600 ms delay). The mock recomputes totals with S6, assigns the next e-NCF per type (`E31`/`E32` + 10 digits, no gaps or repeats) and, for 31, `FechaVencimientoSecuencia` = 31 December of the next year (Informe §7; ADR 0055). Emission always succeeds in this story; e-CF states belong to the "Estado de cada e-CF" story.
- **S15** — Every view handles loading, empty, error and success states (CLAUDE.md).
- **S16** — New screens and modals (emitted invoice, leave modal, draft modal) and the form changes from Decisions 4–8 are designed in Claude Design and approved before code (ADR 0023).

## Tasks

| ID | Task | Specs | Est. | Depends | Route | Status | Commit |
|---|---|---|---|---|---|---|---|
| T1 | Register decisions as ADRs | S5–S14 | 60 min | — | inline | done (ADRs 0137–0148; assess: passive, no review) | 0d92b49 |
| T2 | Update the Nueva factura design and design the emitted invoice and draft modals | S4, S5, S12, S13, S15, S16 | 90 min | T1 | inline | done ([canvas](https://claude.ai/artifact/3g7JXRsoMDMz3JG8vZAunZ) v119 approved; ADRs 0149–0150) | 37d37b1 |
| T3 | Money and totals calculation in `packages/shared` + tests | S2, S6, S7, S9 | 120 min | T1 | inline | done (RED → GREEN, 26 tests; BigInt for intermediate products) | 1843f03 |
| T4 | Invoice schema in `packages/shared` + tests | S3, S4, S8–S11 | 120 min | T3 | inline | done (RED → GREEN, 42 + 2 tests; ADRs 0151–0152) | d10338b |
| T5 | Mock routes `/api/facturas` with e-NCF sequence + tests | S11, S14 | 120 min | T4 | inline | done (RED → GREEN, 6 + 18 tests) | 405b066 |
| T6 | `useFacturas` composable + tests | S5, S14 | 60 min | T5 | inline | done (RED → GREEN, 18 tests) | |
| T7 | Nueva factura form: header fields and states | S1, S3, S4, S8, S15 | 120 min | T2, T6 | inline | pending | |
| T8 | Lines editor and totals panel | S1, S2, S4, S9–S11 | 120 min | T7 | inline | pending | |
| T9 | Emit and emitted invoice page + E2E | S3, S5, S15 | 120 min | T8 | inline | pending | |
| T10 | Draft autosave, restore and leave modals + E2E | S12, S13 | 120 min | T8 | inline | pending | |

Total: 1,050 min. Route: inline for every task (no Writer trigger: tasks depend on each other in sequence).

## Log

- **L1** (2026-12-04) — Story started from `/hoy`: no tasks left for the week of 2026-11-30. PR #6 (servicios) merged first (`882c4cf`) so the branch has clientes and servicios.
- **L2** (2026-12-04) — Decisions, with Ronald's reasons:
  1. Emit → emitted-invoice page. "Porque en cuanto se emite una factura, se querrá imprimir."
  2. Totals in `packages/shared`. "Como los dos son JavaScript, al final van a dar el mismo resultado, pero el backend siempre tiene que confirmar."
  3. Integer cents. "Porque así nunca perdemos precisión."
  4. Issue date: today by default, editable. "Igual que en la DGII, que pone hoy por defecto pero también deja elegir cualquier fecha, aunque puede que haya que agregar validaciones."
  5. Not in the future, no minimum. "Esto lo decidirá el backend después."
  6. Quantity up to 2 decimals. "Para tenerlo igual que en la DGII."
  7. 100 lines for 31 and 32. "Para tener una base común."
  8. Save to catalog on emit. "Así el backend puede guardar todo en una sola transacción."
  9. Confirm and draft on leave. "Por si se prefiere hacer otra cosa sin perder los datos que ya se poseen."
  10. Autosave; the modal discards. "Por si se cierra la página o pasa algo, por si acaso."
  11. Draft in the browser. "Porque no es tan importante como para saturar la base de datos."
  12. Ask before restoring. "En este caso siempre hay que dejar que el usuario decida."
- **L3** (2026-12-04) — Ronald approved the document ("Sí"). Notion tasks T1–T10 created under the story with Semana 2026-11-30 and their dependencies; branch `feat/crear-factura-31-32` created from `main` at `882c4cf`.
- **L4** (2026-12-04) — T1 done: ADRs 0137–0148, approved by Ronald ("Dale") and committed as `0d92b49`. ADR 0146 adds "emitting deletes the draft" as a consequence; ADR 0139 records that Ronald asked for Claude's recommendation before choosing. `gentle-ai review assess`: passive (`non_executable_only`), no review due. Next: T2 (design).
- **L5** (2026-12-04, T2) — Canvas "FacturaRD — Layout" version 119. `Factura.dc.html` updated: editable issue date with calendar button and help "Hoy por defecto. Puedes elegir un día anterior.", future-date error "La fecha no puede ser posterior a hoy.", checkbox "Guardar en el catálogo al emitir", counter "N de 100 líneas", sample quantity 1.5, and a `state` prop (normal, fechaFutura, salir, borrador) for the leave and draft modals. New `FacturaEmitida.dc.html` (31 dark, 32 light). Ronald approved without changes ("Aprobado"); the proposals became ADRs 0149 (disabled "Imprimir" with notice) and 0150 (modal copy, primary actions, draft summary). No mobile boards for these screens (`UModal` adapts; the emitted page stacks).
- **L6** (2026-12-04, T3) — `packages/shared/src/facturas/totales.ts`: `toCents`, `fromCents`, `toHundredths`, `roundHalfUpDiv` (Informe §13, integer only), `lineAmounts` (pp. 40, 44) and `invoiceTotals` (ITBIS on the taxed total of each rate, fields 100–102, p. 21; S7 page fixed from p. 18). RED seen (module missing), then GREEN: 26 tests, including the Facturador Gratuito case of ADR 0053 and the board sample. Price × quantity × percent can pass `Number.MAX_SAFE_INTEGER`, so products use BigInt; a result that still does not fit throws `RangeError`. Open for T4: the schema needs a highest quantity (or line amount) so a valid invoice never reaches that error. lint, typecheck, test: green (shared 216, web 417).
- **L7** (2026-12-04, T4) — T3 commit `1843f03` assessed `medium` / `under_budget`: not reviewed, the boundary stays at `37d37b1`. Two decisions for T4: highest price × quantity per line = RD$999,999,999.99, "Porque reutiliza un tope que ya existe y garantiza que el total nunca se pase del límite." (ADR 0151); a typed line is "servicio" by default and editable, "Por la flexibilidad." (ADR 0152; the approved design lacks the control, so T8 adds it to the board first). Found in the Formato (field 9, p. 8): "Las facturas por entrega gratuita (código 3), no son válidas para crédito fiscal", so the schema rejects Gratuito on 31 and T7 hides it. `packages/shared/src/facturas/factura.ts`: `invoiceInputSchema` (type, issue date in Santo Domingo, income type, client rules, payment rules, 1–100 lines reusing the service fields, discounts, `saveToCatalog`), code lists from the Formato, `todayInSantoDomingo`; `errors.ts` gains `validationErrorsByPath` (dotted paths for line errors; `validationErrorsFrom` unchanged). RED seen (module missing), GREEN 42 schema tests + 2 for the new error helper. lint, typecheck, test green (shared 260, web 417).
- **L8** (2026-12-04, T5) — T4 committed as `d10338b` (docs `eb3adb3`); open slice from `37d37b1` assessed `medium` / `under_budget`, not reviewed. T5: `packages/shared` gains `invoiceSchema` (the emitted invoice as the API answers it: e-NCF, buyer copy, `sequenceExpiresOn` required on 31 and null on 32, lines with `discountAmount`/`amount`, totals in pesos) and `formatEncf`. `apps/web/server/utils/facturas-store.ts` validates with `invoiceInputSchema`, checks the client exists, creates services for `saveToCatalog` lines only after every check passed (S11), recomputes totals with S6, takes the next number of each type only when the invoice is saved (no gaps), and sets the expiry to 31 December of the year after the range authorization (the mock range counts as authorized on the day the server starts). Routes `POST /api/facturas`, `GET /api/facturas/:id`, 600 ms delay. lint, typecheck, test green (shared 266, web 435).
- **L9** (2026-12-04, T6) — T5 committed as `405b066`; open slice from `37d37b1` assessed `medium` / `under_budget` (1,815 lines), not reviewed. T6 follows the servicios layout in `layers/facturas/app/`: `facturas/facturas-request.ts` (typed client, answers checked with `invoiceSchema`; 400 → `validation` with line paths, 404 → `not-found`), `facturas/create-facturas.ts` (state idle/loading/success/not-found/error; only the latest load writes; `emit` keeps the emitted invoice so `/facturas/[id]` needs no second call) and `composables/useFacturas.ts` (`useState` wiring). lint, typecheck, test green (shared 266, web 453).
