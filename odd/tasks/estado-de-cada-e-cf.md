# Estado de cada e-CF

Objective: show each e-CF's DGII state and, when it is rejected, why, over the mock routes.
Branch: `feat/estado-de-cada-e-cf` · Delivery: one PR for the story (ask-on-risk) · Test runners: Vitest (`bun run test`) and Playwright (`bun run test:e2e`).
Notion story: "Estado de cada e-CF" (Fase 2 · Facturación y estados).

## Specs

Story criteria, verbatim from Notion:

- **S1** — "Badge de estado en el listado y en el detalle". The list badge already exists; the detail one is missing (Decision 9). ADR 0192.
- **S2** — "Motivo visible cuando hay rechazo".
- **S3** — "Estados simulados en los mocks con la misma forma que la API real". Source of the shape: `docs/dgii/descripcion-tecnica-servicios-dgii.pdf`, "Consulta de resultado e-CF", pp. 22–25 (Decision 1). ADR 0181.

Design:

- **S4** — The contract adds `messages: [{ code, value }]` (DGII `mensajes`, p. 23; Decision 2) and `sequenceUsed` (DGII `secuenciaUtilizada`, pp. 24–25: `true` means the e-NCF cannot be reused). `sequenceUsed` is kept but not shown (Decision 6). ADRs 0182, 0186, 0194.
- **S5** — New `GET /api/facturas/:id/estado` returns only `status`, `messages` and `sequenceUsed` (Decision 10). Assumption: 404 with `{ message }` for an unknown id, as `GET /api/facturas/:id`. ADRs 0190, 0194.
- **S6** — The mock always resolves "en proceso" to "aceptado" (Decision 5). Rejected and conditionally accepted sample invoices carry messages, which are invented sample data, not DGII codes. Assumption: it resolves about 5 s after the invoice is emitted. ADR 0185.
- **S7** — While an invoice is "en proceso", the detail asks again after 2, 4, 8 and 16 s (Decisions 3, 4). It stops on a result, on leaving the screen, or after the last try; then it says the invoice is still in process and offers "Consultar de nuevo", which asks once, at once (Decision 12, ADR 0195); while it asks, the button stays, busy, so the keyboard focus is kept (Decision 14, ADR 0197). Assumption: it starts again each time such an invoice is opened. ADRs 0183, 0184, 0193.
- **S8** — A failed query counts as a try and the sequence goes on. If the last try fails, an error toast that closes by itself is shown (Decision 11, L4). ADR 0191.
- **S9** — The detail shows the estado badge and one alert per estado, always visible; it replaces the fixed "Factura emitida." alert (Decision 9). ADRs 0189, 0192, 0193.
- **S10** — The DGII messages are shown only for "rechazado" (Decision 7), and only in the detail (Decision 8). ADRs 0187, 0188.

Out of scope: consumer invoices under RD$250,000 are sent to the DGII as a summary with their own flow and no "en proceso" state (`docs/dgii/informe-tecnico-e-cf-v1.0.pdf`, PDF pp. 17–18). The mock treats them like the rest; revisit when the provider is connected.

## Tasks

| ID | Task | Specs | Est. | Depends | Route | Status | Commit |
|---|---|---|---|---|---|---|---|
| T1 | Register decisions as ADRs and document the DGII source | all | 60 min | — | inline | done (ADRs 0181–0191; assess: medium, under budget, no review due) | 6acf3ce |
| T2 | Design the invoice detail states in Claude Design | S7–S10 | 60 min | T1 | inline | done (boards approved; ADRs 0192–0193; no review due) | e069a92 |
| T3 | Status message and status response schemas in shared + tests | S4, S5 | 60 min | T1 | inline | done (RED then GREEN; lint, typecheck, test pass; no review due) | bd1d70d |
| T4 | Mock status endpoint, seed messages, resolve to aceptado + tests | S3, S5, S6 | 90 min | T3 | inline | done (RED then GREEN; lint, typecheck, test pass; no review due) | 94fd6d0 |
| T5 | Status polling composable + tests | S7, S8 | 90 min | T4 | inline | done (verified, no blockers; lint, typecheck, test pass) | 081d3bf |
| T6 | Detail page: badge, alert, reasons, retry button + E2E | S1, S2, S7–S10 | 120 min | T2, T5 | inline | done (verified, no blockers; lint, typecheck, test, E2E pass) | 56f6b0e |

## Log

- **L1** (2026-12-14) — User request: `/hoy` with no tasks for the week. Story chosen over "Publicar demo MVP": "A". Decisions 1–11 were taken one at a time: 1 get the official source (the user downloaded the DGII document); 2 "A" (`mensajes: [{ codigo, valor }]`); 3 "B" (automatic query); 4 "B" (2, 4, 8, 16 s); 5 "A" (always aceptado); 6 "B" (keep, do not show); 7 "A" (only rechazado); 8 "A" (only detail); 9 "A" (alert per estado); 10 "B para evitar cargar con datos innecesarios"; 11 "A" (ignore a failed query). Plan and tasks approved: "Aprovado". Notion tasks T1–T6 created under the story with their blockers.
- **L2** (2026-12-14, T1) — Observed: `estado.ts` cites the four states at "p. 15"; in the PDF file they are on page 16 (printed 12). Fix the citation in T3.
- **L3** (2026-12-14, T1) — The user gave the reasons for decisions 1–9 in Spanish (10 was given earlier); ADRs 0181–0190 written. The reason for decision 11 is still missing, so ADR 0191 is pending.
- **L4** (2026-12-14, T1) — Reason for decision 11, verbatim: "Para seguir intentanto y ya si en el último intento falla mostrarle un error tipo snack que desaparezca solo". It adds a requirement: a toast when the last try fails. S8 rewritten; ADR 0191 written.
- **L5** (2026-12-14, T2) — UI decisions: badge next to the e-NCF ("A"); activity indicator while querying ("A"). The user asked for the mobile version ("Solo falta la versión para móvil") and approved desktop and mobile boards with their texts: "Aprovado". [Canvas](https://claude.ai/artifact/3g7JXRsoMDMz3JG8vZAunZ), `FacturaDetalle*` and `FacturaDetalleMobile*`. ADRs pending the reasons.
- **L6** (2026-12-14, T2) — Reasons: badge in the header, "Más visible a primera vista"; activity indicator, "Se ve en tiempo real lo que pasa". ADRs 0192 and 0193 written.
- **L7** (2026-12-14, T3) — Field names asked before the schema, because CLAUDE.md requires English and Decisions 2 and 6 used the DGII names: "A porque ya es como lo tenemos" (ADR 0194). RED: 9 new tests failed; GREEN: `invoiceStatusSchema` in `estado.ts`, spread into `invoiceSchema`; mock store and web fixture send `messages: []`, `sequenceUsed: true` (assumption for a number already taken; T4 owns the seeds). Shared 309, web 605 pass. The `estado.ts` citation now says p. 16 (L2). Risk: none.
- **L8** (2026-12-14, T4) — RED: 7 new tests failed; GREEN: `statusOf` in the mock store, route `[id]/estado.get.ts`, invented messages on the rejected and conditional seeds; web 613 pass. A temporary dev server answered 200 for a rejected sample and 404 for an unknown id. Implementation choice for S6: the invoice resolves when its estado is asked (5 s or more after emission), not on list or get, so sample invoices stay "en proceso" until opened. Risk: none.
- **L9** (2026-12-14, T5) — Decision 12, "Consultar de nuevo": options full cycle / single query / query then cycle; verbatim: "B para no sobecargar al servidor". ADR 0195. RED: client tests and both new suites failed; GREEN: `create-status-polling.ts`, `useInvoiceStatusPolling.ts`, `getInvoiceStatus` (with `retry: 0`, so one try is one request). Risk: item 4 (async ordering); independent verifier and native review apply.
- **L10** (2026-12-14, T5) — Independent verifier: S7 (composable part) and S8 met, no blockers; two probes added as regression tests. Advisories: a request that never settles keeps the phase in "polling" (needs a decision on a timeout); `retry()` has no guard of its own, so T6 shows the button only in phase "stopped".
- **L11** (2026-12-14, T5) — Decision 13, time limit of each status query: options none / 5 s / 15 s; verbatim: "Sin límite porque eso lo define el backend en los headers". Clarified that headers arrive with the response, so the backend has to cut the query itself; confirmed with "Sí". ADR 0196. Phase 3: the API limits the query and answers with an error.
- **L12** (2026-12-14, T5) — Native review of the slice 117bb6c..081d3bf: risk high, consent granted, approved and acknowledged (boundary now 081d3bf). Advisory, non-blocking: R4-001 no client-only guard in the immediate watcher; R3-001 same id still "en proceso" does not restart; R4-002 the cause of a failed status query is never logged; R2-001 ADRs 0182, 0186, 0190 do not point to 0194; R2-002 the mock delay comment says "emission" but counts from when the store saved the invoice.
- **L13** (2026-12-14, T6) — Asked whether to fix the five advisories of L12 as part of T6; verbatim: "Sí". T6 includes R4-001, R3-001, R4-002, R2-001 and R2-002.
- **L14** (2026-12-14, T6) — `invoice-status-view.ts`, badge and alert in the detail, the five L12 advisories, `e2e/estado.spec.ts`. Feature-end verifier: S1–S10 met, no blockers; two advisories (keyboard focus is probably lost when "Consultar de nuevo" disappears; a rejection with no messages shows a fallback sentence not in the design). E2E facturas: 170 pass, 1 WebKit failure from a race in the new spec (the clock moved before the next wait existed); fixed in the spec, then 24/24 repeats of the two clock tests in three browsers.
- **L15** (2026-12-14, T6) — Decision 14, the button while "Consultar de nuevo" asks: options hide it / keep it busy / hide it and move the focus; verbatim: "B Para mantener el UX". ADR 0197.
- **L16** (2026-12-14, close) — Native review of 081d3bf..56f6b0e: high, consent granted, approved and acknowledged (boundary now 56f6b0e). One suggestion, non-blocking (R4-001): while a manual retry is stalled the button stays busy and the only way out is to leave or reload; Phase 3 must confirm that the API limit also covers stalled connections (ADR 0196). Story code complete; next step: pull request (user decision).
