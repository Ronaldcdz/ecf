# Gestión de clientes (RNC o cédula)

Objective: list, create, edit and search clients in the `clientes` layer, with a typed API client over mock routes.
Branch: `feat/gestion-de-clientes` · Delivery: one PR for the story · Test runners: Vitest (`bun run test`) and Playwright (`bun run test:e2e`).
Notion story: "Gestión de clientes (RNC o cédula)" (Fase 1 · Base del sistema).

## Specs

- **S1** — Story criterion, verbatim from Notion: "Listar, crear, editar y buscar clientes".
- **S2** — Story criterion, verbatim: "Validación de RNC (9 dígitos) o cédula (11 dígitos) con el esquema de packages/shared". Length only, digits only (Decision 7). A future API check of whether the document exists is out of scope.
- **S3** — Story criterion, verbatim: "Estados de carga, vacío y error".
- **S4** — Client fields (Decision 1, e-CF buyer fields 38, 40 and 42–45, `docs/dgii/formato-e-cf-v1.0.pdf` pp. 13–14): document type (RNC or cédula), document number, razón social, email (max 80, valid format), address (max 100), provincia and municipio (6-digit Tabla III codes). País is not stored: DGII field 46 only applies to e-CF 46, not to 31–34 (L3). Contacto (field 41) is not stored either (L4).
- **S5** — Required fields: document type, document number and razón social. Everything else is optional (Decision 13).
- **S6** — Provincia and municipio are two linked dropdowns. The app stores the 6-digit codes. The Tabla III list lives in `packages/shared`, citing `docs/dgii/formato-e-cf-v1.0.pdf` printed pp. 62–83 (Decision 2). Only provincias and municipios are stored; the municipio list has no distritos municipales (ADR 0114). A municipio needs a provincia and must be inside it.
- **S7** — Search runs in the browser. The list loads once and the page filters it as the user types, matching razón social, document number and email. Provincia is a list filter, not part of the text search; its control is defined in the T2 design (Decisions 3, 3b, L2, L4).
- **S8** — Create and edit happen in a `UModal` over the list (Decision 4).
- **S9** — No removal of clients in this story (Decision 5).
- **S10** — A duplicate document number is rejected. The form shows an error on the document field (Decision 6).
- **S11** — The document input has a mask: the user types digits, dashes appear right after the digit that completes a group. RNC `1-01-12345-6`, cédula `001-1234567-8`. The mask follows the document type. The stored value is digits only. Own composable `useDocumentMask`, no new dependency (Decisions 7b, 8, 9).
- **S12** — Mock API in `apps/web/server/api/clientes/`: `GET /api/clientes`, `POST /api/clientes`, `PUT /api/clientes/:id`. One Zod schema for create and update (Decision 10).
- **S13** — The mock keeps clients in memory, seeded with 20 sample clients. Edits are lost when the dev server restarts (Decision 11). The three routes wait 600 ms, like the login (L7). The rules live in `apps/web/server/utils/clientes-store.ts` (L7).
- **S14** — List columns: razón social, document, email, provincia, plus an "Editar" button. Rows sorted by razón social, A to Z. No pagination (Decision 12).
- **S15** — The list and the modal are designed in Claude Design and approved before code (ADR 0023).

## Tasks

| ID | Task | Specs | Est. | Depends | Route | Status | Commit |
|---|---|---|---|---|---|---|---|
| T1 | Register decisions as ADRs | S1–S14 | 60 min | — | inline | done | 93e36fe |
| T2 | Design the client list and the create/edit modal in Claude Design | S1, S3, S8, S14, S15 | 90 min | T1 | inline | done (canvas v105 approved) | 7536d72 |
| T3 | Client schemas in `packages/shared` (document validation, fields, errors) + tests | S2, S4, S5, S10 | 90 min | T1 | inline | done (RED → GREEN, 47 tests) | d58467d |
| T4 | Tabla III (provincias and municipios) in `packages/shared` + tests | S6 | 90 min | T1 | inline | done (RED → GREEN, 104 tests in shared) | d9555b9 |
| T5 | Mock routes `/api/clientes` + 20 seed clients + duplicate check + tests | S10, S12, S13 | 90 min | T3, T4 | inline | done (RED → GREEN, 28 tests; routes checked on a dev server) | 40b7e4b |
| T6 | `useClientes` composable + `useDocumentMask` + tests | S1, S11 | 90 min | T3, T5 | inline | done (RED → GREEN; 40 new tests in the layer, 4 in shared) | ff91031 |
| T7 | List page: table, search, loading/empty/error states + E2E | S1, S3, S7, S14 | 120 min | T2, T6 | inline | pending | — |
| T8 | Create/edit modal: form, mask, linked dropdowns, errors + E2E | S1, S2, S5, S6, S8, S10, S11 | 120 min | T2, T6, T7 | inline | pending | — |

## Log

- **L1** (2026-11-25) — User request: "Clientes" (story "Gestión de clientes (RNC o cédula)"). Decisions 1–13 were taken one at a time in the conversation.
- **L2** (2026-11-26) — User correction on Decision 3b (which columns the search matches). User: "The columns left is better to be filtered". Confirmed meaning: contact and provincia become filters instead of part of the text search. S7 rewritten; T2 (design) and T7 (list page) now include the filter controls. ADR 0089.
- **L3** (2026-11-26) — Open item on país. User: "Is that a field for client?" then "Do we manage that kind of ecf?" then "1 remove it because we will add it when add ecf 46". DGII format p. 14, field 46 `<PaisComprador>` is code 0 (not applicable) for e-CF 31–34 and 3 (optional) only for 46. País removed from the client; S4 rewritten, assumption line deleted. ADR 0101.
- **L4** (2026-11-26, T2) — Contacto filter design led to removing contacto. User: "Contacto should not be there because it's already included in the main search." (it was not; clarified), then "It should not match contacto. Actually, we should not save in the DB contacto as a field since it already includes name and phone number", then option "2" (remove), reason "let's add when we add support for more ecfs". Told that field 41 is code 3 (optional) for 31–34; user kept "2, use teh same one" = reason "keep the UI cleaner". S4, S7, S14 rewritten; only filter left is provincia. ADR 0102.
- **L5** (2026-11-26, after T3) — Native review of the story range (base 703cfa7) approved with 4 advisory findings. User: "Fix all now". Fixed: the saved-client schema now uses the same document rule as the form (DOCUMENT_LENGTH by type) and trims the razón social (R2-001, R3-saved-schema-type-length); S4 and ADR 0086 now cite DGII fields 38, 40 and 42–45 instead of "41–45" (R2-002). The municipio–provincia link (R3-municipality-province-link) needs Tabla III and moves to T4.
- **L6** (2026-11-30, T4) — The table is printed on pp. 62–83 of the PDF (the "84" in the earlier S6 was the index page). It has three levels: provincia, municipio and distrito municipal; the DGII text does not say which one `<MunicipioComprador>` expects. User: "1" (municipios only), reason "distritos municipales can be too big and I prefer to let the client write it in the field Dirección". 32 provincias and 155 municipios (an early count of 153 missed two rows without the "MUNICIPIO" prefix). ADR 0114. Then, on a municipio without a provincia, user: "Neither. Remember that the cliente has to select first Provincia and then Municipio is going to be filtered based on which Provincia was selected". Meaning: the form (T8) cannot produce that case. The schema keeps the same rule for the API: a municipio without a provincia, or outside it, is rejected (closes review item R3-municipality-province-link).
- **L7** (2026-11-30, T5) — Where the mock logic lives: user chose option 1, `apps/web/server/utils/clientes-store.ts` (server only) over a new `clientes` layer; reason "to keep it simple for now" (ADR 0115). Simulated delay: user chose option 1, 600 ms on the list, create and edit routes, the same as the login (ADR 0078); reason "to make it more realistic" (ADR 0116). Duplicate document answers 400 with the error on `documentNumber` (ADR 0092); an unknown id on edit answers 404 `{ message: "No existe ese cliente." }`; the list is sorted by razón social with `localeCompare('es')` (S14). The seed has 20 invented clients with real Tabla III codes and fixed ids `00000000-0000-4000-8000-0000000000NN`.
- **L8** (2026-11-30, T6) — After a create or an edit, how does the list update? User: "2 so we won't have to make a second call to the API". `useClientes` puts the saved client into the list it already has and sorts it A to Z (ADR 0117). To keep one copy of the sort rule, `sortClientes` now lives in `packages/shared` and the mock store uses it too. Layout, following the `auth` layer: `layers/clientes/app/clientes/` (`clientes-request.ts`, `clientes-list.ts`, `create-clientes.ts`, `document-mask.ts`) and `app/composables/` (`useClientes.ts`, `useDocumentMask.ts`). Left for T8: what the form does with the digits when the user changes the document type (the mask cuts them to the new length), and the cursor position when the user types in the middle of the field.
