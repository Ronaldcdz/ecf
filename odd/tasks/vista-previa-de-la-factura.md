# Vista previa de la factura

Objective: show the invoice as a printable document laid out like the DGII printed representation (RI), before emitting (modal in Nueva factura) and after (emitted invoice page), over the mock routes.
Branch: `feat/vista-previa-de-la-factura` · Delivery: one PR for the story (ask-on-risk) · Test runners: Vitest (`bun run test`) and Playwright (`bun run test:e2e`).
Notion story: "Vista previa de la factura" (Fase 2 · Facturación y estados).

## Specs

Story criteria, verbatim from Notion:

- **S1** — "Vista con datos del emisor, cliente, líneas y totales".
- **S2** — "Lista para imprimir (el PDF con QR llega en la Fase 3)".

Design:

- **S3** — One invoice document component used in two places: Nueva factura (draft, no e-NCF) and `/facturas/[id]` (emitted) (Decision 1). Resolves the note in ADR 0137.
- **S4** — In Nueva factura, a "Vista previa" button opens the document in a fullscreen `UModal` built from the current form data; closing it returns to the form unchanged (Decision 2). Assumption: in the draft, e-NCF and sequence expiry show "Se asigna al emitir" (ADR 0055); totals use the shared calculation (ADR 0138).
- **S5** — Issuer data comes from the session's active company, extended with the fields of `docs/dgii/informe-tecnico-e-cf-v1.0.pdf` §18.2.1.B (p. 29): nombre comercial (if any), razón social, RNC, dirección, municipio, provincia. The login response schema in `packages/shared` and the demo account carry them (Decision 3). Assumptions: sucursal is left out (the demo company has none); municipio and provincia are stored as Tabla III codes and printed as names; an old session cookie without the new fields counts as signed out.
- **S6** — Layout follows Informe §18.2 (pp. 29–33), plain black-on-white sheet as in `design/vista-previa-factura/01-hoja-sobria.html` (ADR 0208): top right type of e-CF in words, e-NCF, sequence expiry (31 only); top left issuer and fecha de emisión; below, buyer razón social and RNC; center lines (cantidad, "E" left of the description when exempt, descripción, unidad de medida in words, precio, ITBIS, valor); totals (subtotal gravado, subtotal exento, total ITBIS, total) (Decision 5).
- **S7** — "Imprimir" is enabled in both places and calls `window.print()`; print styles hide the app layout and use Carta paper (`@page { size: letter }`) (Decisions 4, 6). Supersedes ADR 0149.
- **S8** — Each printed sheet carries a not-valid mark (Decision 8): draft "BORRADOR — Sin e-NCF. No válido como comprobante fiscal."; emitted "Vista previa — No válido como comprobante fiscal hasta tener código QR."
- **S9** — Bottom left, a 22×22 mm box at least 2 cm from the edge with "Código QR — disponible en la Fase 3", plus empty "Código de seguridad" and "Fecha de firma" (Informe §18.2.3, pp. 32–33; Decision 7).
- **S10** — When the lines don't fit one sheet, the full header (S6 top part) repeats on every sheet (Informe p. 29, note 41) and each sheet shows "Página N de M" (Decision 9). 10 lines per sheet; descriptions are clamped to two rows on the sheet; totals and the QR box only on the last sheet (ADR 0209).

Out of scope: real QR, security code and signature date (Phase 3, provider); foreign currency (the app only issues in DOP).

## Tasks

| ID | Task | Specs | Est. | Depends | Route | Status | Commit |
|---|---|---|---|---|---|---|---|
| T1 | Register decisions as ADRs and document the DGII source | all | 60 min | — | inline | done (ADRs 0198–0206, 0149 superseded; assess: passive, structural readback, no review due) | 96cdf1a |
| T2 | Design the invoice document (modal, emitted page, printed sheets) in Claude Design | S3, S4, S6–S10 | 90 min | T1 | inline | done (boards approved; ADRs 0207–0209; design in `design/vista-previa-factura/`) | 5472d67 |
| T3 | Issuer fields in the login schema, demo account and session + tests | S5 | 90 min | T1 | inline | done (lint, typecheck, 980 unit tests and 138 auth/base E2E green; Risk: none; native review approved, lineage review-c97795025eef1346) | 996e825 |
| T4 | Invoice document model (draft or emitted + issuer → sections, words, totals) + tests | S1, S4–S6 | 90 min | T3 | inline + 2 writers (line unit propagation; document model) after the context backstop | done (lint, typecheck, 1,016 unit tests green; ADR 0210; Risk: none, contract change is mock-only and was reviewed in the commit) | ef6dbd4, 18db2e5 |
| T5 | Split lines into sheets with repeated header and page numbers + tests | S10 | 90 min | T2, T4 | inline | done (lint, typecheck, 1,030 unit tests green; Risk: none) | (this commit) |
| T6 | Invoice document component and print styles (Carta, mark, QR box) | S1, S2, S6–S10 | 120 min | T5 | inline | pending | |
| T7 | "Vista previa" modal in Nueva factura + E2E | S3, S4, S7 | 90 min | T6 | inline | pending | |
| T8 | Emitted page uses the document; "Imprimir" enabled + E2E | S3, S7, S8 | 90 min | T6 | inline | pending | |

## Log

- **L1** (2026-12-15) — User request: `/hoy` with no tasks for the week. Story chosen over "Publicar demo MVP": "Vista previa de la factura". Decisions taken one at a time: 1 both places; 2 fullscreen modal; 3 extend the session's active company; 4 print enabled with a not-valid mark; 5 follow Informe §18.2; 6 Carta; 7 reserve the QR box; 8 one mark per state; 9 full header on every sheet. Plan and tasks approved: "Aprobado".
- **L2** (2026-12-15, T2) — The Claude Design canvas (claude.ai artifact, ADR 0037) cannot be reached from this Pi session: no tool reads or edits claude.ai artifacts. User: "Crealo con gentle-design para ver cómo queda". Boards in `design/vista-previa-factura/`: 01 sheet A (plain, black on white), 02 sheet B (brand header band, diagonal watermark), 03 sheet A page 2 of 2 (repeated header, totals, QR box), 04 draft modal desktop, 05 emitted page with the document, 06 draft modal mobile. Proposal for S10: 10 lines per sheet; a stress sheet with 2-line descriptions overflows by 43 px at 12 lines, fits exactly at 11 and leaves 43 px at 10. Pending: Ronald's choice of direction and approval.
- **L3** (2026-12-15, T2) — Boards approved: "Aprovado". Direction: "Hoja A, sobria" (board 02 kept as the rejected alternative). 10 lines per sheet and the modal, emitted page and mobile boards accepted unchanged. ADRs 0207 (design with gentle-design for this story), 0208 (plain sheet), 0209 (10 lines per sheet).
- **L4** (2026-12-15) — Slice boundary: the branch is past ~400 authored lines after T2 (1,597; about 1,300 are the generated design boards in `design/vista-previa-factura/`). Code tasks T3–T8 start a new review slice; the delivery shape is chosen when publishing.
- **L5** (2026-12-21, T3) — `/hoy` with no tasks for the week; user moved T3–T8 to the week of 2026-12-21: "T3 y mover T3–T8 a esta semana". Modeling note: Formato e-CF field 21 is "Nombre o Razón Social Emisor" (p. 9), so `company.name` already is the razón social and keeps its name (the header is unchanged). New fields: `tradeName` (null when none, ADR 0112), `rnc` (9 or 11 digits, field 20), `address` (≤100, field 24), `municipality` and `province` (Tabla III, fields 25–26, both required because the printed invoice shows them). Code→name lookup for printing is left to T4. An old cookie whose company is only a name is dropped as signed out (`create-auth` restore).
- **L6** (2026-12-21, T4) — Open point: invoice lines carried no unit of measure. User chose "Guardarla en cada línea de la factura" (ADR 0210); the unit is a Tabla IV code or null (service unit is optional, ADR 0124), committed in ef6dbd4. The seed invoices have no units, so the preview shows empty unit cells. For T6: the board writes the date as "15-12-2026" while the model uses DD/MM/YYYY (`dateText`), and the board labels the expiry "Fecha de vencimiento"; the template prints `NOT_ASSIGNED_TEXT` for a draft e-NCF.
- **L7** (2026-12-21) — User: "Continúa pero no hagas commit hasta que no te diga que pases a la siguiente fase porque así puedo revisar lo que haces". From T5 on, no commits until the user says to move to the next phase; changes stay in the working tree and Notion keeps the task "En Progreso" until the commit hash exists.
