# Publicar demo MVP

Objective: publish the frontend MVP at `https://ecf-rd.vercel.app`, with CI, README and Lighthouse green.
Branch: `feat/publicar-demo-mvp` · Delivery: one PR for the story · Test runners: Vitest (`bun run test`) and Playwright (`bun run test:e2e`).
Notion story: "Publicar demo MVP: deploy, README, GIF y diagrama" (Fase 2 · Facturación y estados).

## Specs

Story criteria, verbatim from Notion:

- **S1** — "Deploy en Vercel con botón de demo". Automatic from GitHub: `main` publishes and each PR gets a preview URL (Decision 8, ADR 0222); the URL is `ecf-rd.vercel.app` (Decision 9, ADR 0223). The demo button already exists and only fills the form (ADR 0070).
- **S2** — "README con GIF, diagrama, decisiones técnicas y sección de uso de IA".
- **S3** — "Lighthouse y tests en verde".
- **S4** — "Actualizar CV y LinkedIn con el enlace". Ronald does this one.

Design:

- **S5** — The demo keeps clientes, servicios and facturas in the visitor's localStorage (ADR 0225). The code lives in `apps/web/demo/`; the server routes of the three are deleted and the login route stays (ADR 0226). The data lasts 7 days from its creation, also after signing out, and then starts again from the sample data; damaged data starts again too (ADR 0227). Every change reads the saved data first, so two tabs do not overwrite each other. The 25 sample invoices keep fixed ids (ADR 0215); ids of emitted invoices stay random.
- **S6** — A notice in the login only (Decision 2, ADR 0216), with the text of ADR 0228: "Demo con datos simulados. Lo que crees se guarda solo en este navegador y se borra a los 7 días. No uses datos reales."
- **S7** — GitHub Actions: lint, typecheck and test on every push; Chromium E2E on every PR (Decision 3, ADR 0217). Firefox and WebKit stay local.
- **S8** — Lighthouse 90 or more in the four categories, mobile and desktop, for login, Facturas and Nueva factura, except mobile performance on Facturas and Nueva factura, which is measured and documented with its real score (ADR 0218, ADR 0230). Measured by hand on the published URL, with the report saved.
- **S9** — `README.md` in Spanish and `README.en.md` in English, linked to each other (Decision 6, ADR 0220). Brief AI section: Ronald decides, Claude Code writes the code, link to ADR 0002 (Decision 5, ADR 0219).
- **S10** — One 20–25 s GIF recorded with a Playwright script: demo account → invoice 31 → preview → emit → "Aceptado" (Decision 7, ADR 0221).

Assumptions: the README diagram is `docs/arquitectura/contenedores.png`; the README highlights 5 or 6 ADRs.

Out of scope: Redis, custom domain, real API, Lighthouse in CI.

## Tasks

| ID | Task | Specs | Est. | Depends | Route | Status | Commit |
|---|---|---|---|---|---|---|---|
| T1 | Register decisions as ADRs (0215–0223) | all | 25 min | — | inline | done | 42007fb |
| T2 | Fixed ids for the seed invoices + tests | S5 | 15 min | T1 | inline | done | 1af2ddc |
| T3 | GitHub Actions workflow: checks on push, Chromium E2E on PR | S3, S7 | 30 min | T1 | inline | done | 4c0f7bd |
| T4 | Design the demo notice in the login | S6 | 15 min | T1 | inline | done | 9b8f401 |
| T5 | Demo notice in the login + E2E | S6 | 25 min | T4 | inline | done | 8c78d41 |
| T6 | Connect Vercel and check the demo flow on the PR preview | S1, S3 | 40 min | T2, T3, T5, T11–T13 | inline + Ronald | done | PR #11 (f4c2517) |
| T11 | Keep the demo data in localStorage, with tests | S5 | 45 min | T6 (measured) | worker | done | 6c08d4d |
| T12 | Connect the screens, delete the routes and adapt the E2E tests | S3, S5 | 60 min | T11 | worker | done | ec1a8a1 |
| T13 | Change the notice text in the design, the login and its test | S6 | 15 min | — | inline | done | aa74602 |
| T14 | Optimize the mobile performance of Facturas and Nueva factura | S8 | 90 min | T7 (measured) | inline | done | PR #11 (14f5e0e) |
| T7 | Lighthouse on the three pages and fixes | S3, S8 | 60 min | T6, T14 | inline | done | PR #11 (47c8a1f) |
| T8 | Record the demo GIF with a Playwright script | S10 | 40 min | T5 | inline | done | f06104c |
| T9 | README in Spanish and English | S2, S9 | 40 min | T7, T8 | inline | done | ed2849b |
| T10 | Publish: merge, check production and final Lighthouse | S1, S3, S4 | 30 min | T9 | inline + Ronald | in progress: only the CV and LinkedIn (Ronald) are left | PR #11 (099165b) |

Order: T11, T12 and T13 go before closing T6. T6 closes when the same 11 visits on the PR preview lose no invoice.

E2E tests (T12): the failures and slow answers they simulate with `page.route` go through a hook that exists only in development (`import.meta.dev`), so it never reaches the published build.

Notes for T6, T7 and T10:

- Connecting the repo deploys `main` at once, without the notice: the URL is not shared until T10.
- Vercel preview URLs are marked `noindex`, so the SEO score only counts on production (T10).

## Log

- **L1** (2026-12-22) — User request: `/hoy` with no tasks for the week. Story chosen: "Publicar demo MVP: deploy, README, GIF y diagrama"; PR #10 merged first (ec9fb3b). Decisions taken one at a time: 1 memory with fixed seed ids; 2 notice in the login only; 3 Chromium E2E on each PR; 4 Lighthouse 90+ on three pages, mobile and desktop; 5 brief AI section; 6 "Español con una versión en inglés"; 7 one GIF, from creating the invoice to "Aceptado"; 8 automatic deploy from GitHub; 9 `ecf-rd.vercel.app` (Claude recommended `facturard-demo`). Plan and tasks approved: "Aprobado, empieza por T1". Estimates were lowered from Notion data: 63 finished tasks, 5,525 min estimated, 2,814 min real.
- **L2** (2026-12-22) — Checked before planning: `nuxt build` finishes locally; `facturard.vercel.app` is taken, `ecf-rd.vercel.app` answered 404 (Vercel confirms it when the project is created).
- **L3** (2026-12-22) — T2: two new tests seen red, then green. lint, typecheck, 1,049 unit tests and the 68 Facturas E2E in Chromium pass. A sample invoice's id is its position in `ROWS`, so new rows go at the end.
- **L4** (2026-12-22) — T3: `actionlint` finds no errors. The workflow commands pass in a clean clone with `TZ=UTC CI=true`: frozen install, lint, typecheck, 1,049 unit tests and the 200 Chromium E2E (9.6 min). Not run on GitHub yet: that needs the first push (T6).
- **L5** (2026-12-22) — T3 review: approved, no blockers, by the native review and an independent check. Two notes fixed in a follow-up commit: on `main` each push has its own concurrency group, and the E2E step has a shorter limit than the job so a hung run keeps its traces. Still to check on GitHub in T6: the real E2E duration.
- **L6** (2026-12-22) — T4: boards in `design/aviso-demo-login/`, local also for the next stories (ADR 0224). Ronald chose A, `01-alerta.html` (phone `03-alerta-movil.html`, light mode `04-alerta-claro.html`); `02-texto.html` is the alternative. The alert is neutral with a yellow icon: yellow text on its own tint gives about 3.5:1 in light mode, below AA. The "Vista previa" modal already uses that yellow alert (title about 4.1:1, calculated): measure and fix it in T7.
- **L7** (2026-12-22) — T5: the notice is in `LoginForm.vue`, with an E2E seen red first; the 15 Chromium login tests, lint, typecheck and 1,049 unit tests pass, and the screen matches the boards. One unit run failed with a 5 s timeout in `tailwind-lint.test.ts`: its first test also loaded the ESLint config. That load is now in a `beforeAll` with its own limit, because a slow CI runner could hit it too. `format:check` already failed on 24 files before this task; it is not part of the CI checks (ADR 0217).
- **L8** (2026-12-22) — T6, first run on GitHub (PR #11, `81c6719`): Checks passed in 57 s and the Chromium E2E in 8 min 40 s, far from the 35 min limit. The Vercel build also passes in a clean clone (`VERCEL=1`, Node 26). An independent check left two notes, fixed after it: the comment about traces in `e2e.yml` and the exact text in the E2E of the notice.
- **L9** (2026-12-23) — T6: Ronald connected Vercel; `https://ecf-rd.vercel.app` serves `main`. `ad6e05d` pushed: Checks and Chromium E2E pass on PR #11. The demo flow reaches "Aceptado" on production, but in 6 of 11 full visits the new invoice was then missing from the list or answered 404 (2 of 5 with one visitor, 4 of 6 with two at once): each Vercel instance has its own memory, and two visits got the same e-NCF. Ronald's decision (ADR 0225): "Que sea LS porque solo es para demo". S5, S6 and the tasks change once he approves the new plan. The PR preview is not checked yet.
- **L10** (2026-12-23) — Plan change approved by Ronald ("Si"): new S5 and S6, tasks T11–T13. His decisions, one at a time: one `apps/web/demo/` folder and delete the server routes (ADR 0226); 7 days, then start again (ADR 0227); notice with the 7-day term (ADR 0228).
- **L11** (2026-12-23) — T11 and T13: one snapshot under `ecf:demo:v1`, read before every operation and saved only when it changed. New tests seen red first; lint, typecheck, 1,081 unit tests, the build and the 15 Chromium login tests pass. The login test checks again that the title sits above the text. Accepted limit: if the browser's storage is full, that tab goes on from memory and its next successful save replaces what other tabs saved.
- **L12** (2026-12-23) — T12: the screens use the demo in the browser; the 10 routes and 9 files of `server/utils` are gone (the build has only the login route; the old paths redirect to the login), and the test hook is not in the build. On the local production build the same 11 visits (5 with one visitor, 3 rounds of two) lose no invoice; the Vercel preview is still to check in T6. lint, typecheck, 1,081 unit tests, 202 Chromium E2E and 69 Facturas E2E in Firefox pass (Firefox ran before the routes were deleted; WebKit not run). The new S5 E2E already passed before the change, because one dev server keeps its memory: it guards the behavior, it does not reproduce the Vercel fault.
- **L13** (2026-12-23) — T6 closed: `f4c2517` pushed with Ronald's permission; Checks and Chromium E2E pass. On the Vercel preview the same 11 visits lose no invoice and show no errors, the notice has the new text, and three sample invoices open from another browser. Ronald turned Vercel Authentication off so the preview can be tested: turn it on again before Phase 3 brings real data. The native review of `ad6e05d..f4c2517` was approved with minor notes; one is fixed with T7: data created with the clock ahead now counts its 7 days from the corrected clock.
- **L14** (2026-12-23) — T7, median of three runs on the preview, mobile / desktop performance: login 96/100, Facturas 66/97, Nueva factura 76/96; accessibility and best practices 100. SEO lacked only the description, now added (100 on the local build). Production, still without localStorage, gives 67 and 77 on mobile, so the cause is older. A prototype (no hidden table on phones, media-query and idle hydration) did not help and was discarded. Ronald chose to optimize before publishing: T14 (ADR 0229).
- **L15** (2026-12-23) — T14. L14 was wrong about the prototype: the machine was slower while measuring it. With alternated runs (local, mobile, median of five), not building the hidden table and pages on phones and a light skeleton take Facturas from 57 and 61 (two series) to 62. Hydrating the Nueva factura sections in parts gave 74 and 76 to 78, but lost taps made before a section was active (`nueva-encabezado.spec.ts`, 6 of 6), so it was removed. Facturas cannot reach 90 while its data lives in the browser. Ronald adjusted the goal: ADR 0230, S8 rewritten.
- **L16** (2026-12-23) — T7: the yellow alert title of the "Vista previa" modal measured 3.86:1 in light mode (7.7:1 in dark), below AA. It now follows the login notice approved in L6: neutral text, yellow icon.
- **L17** (2026-12-23) — T7 closed. Median of five runs on the preview of `47c8a1f`, mobile/desktop: login 94/100, Facturas 63/93, Nueva factura 75/99; the adjusted goal is met. The published version gives the same mobile scores, so T14 did not raise the Facturas score on Vercel; its blocked time went from 1,230 to 940 ms. Details in `docs/lighthouse.md`. SEO and the saved reports wait for the published URL (T10).
- **L18** (2026-12-23) — Ronald approved both READMEs without changes and gave permission to push them.
- **L19** (2026-12-23) — Native review of `f4c2517..a225802`: approved, no blockers (lineage `review-36cbfee664bdb4e0`). Three of its four suggestions are applied (README browser install step, the measurement filter named, a comment on the saved date). Left open: `record-demo.ts` leaves its temporary video behind if it fails.
- **L20** (2026-12-23) — Ronald authorized publishing. PR #11 merged (`099165b`) with CI green, also on `main`. On production: 11 of 11 visits keep the new invoice, the notice is shown and three sample invoices open in another browser. Final Lighthouse, mobile/desktop: login 94/100, Facturas 69/97, Nueva factura 75/95; the other three categories are 100. Reports in `docs/lighthouse/`. Left: Ronald adds the link to his CV and LinkedIn (S4).
- **L21** (2026-12-23) — Ronald: "Sí, un par más de capturas y también que se vea el móvil. Busca el por qué en el about del repo sale una url que no es la de verdad". The About pointed to `ecf-weld.vercel.app` (404), most likely Vercel's provisional domain: the repository changed one second after its first deployment status. Changed to `https://ecf-rd.vercel.app` with Ronald's yes. Both READMEs get five screenshots taken by `apps/web/playwright/capture-screens.ts` (ADR 0231). They showed that Nueva factura cut the issue date, the income type and the calendar button on phones, since 2026-12-04; Ronald approved the fix in the same pull request (`grid-cols-1` in `FacturaTipoSection.vue` and `FacturaPagoSection.vue`), with a test at 320 px seen failing first.
