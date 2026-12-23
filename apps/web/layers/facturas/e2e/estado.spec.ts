/**
 * The estado of an e-CF in its detail (`odd/tasks/estado-de-cada-e-cf.md` S1, S2, S7–S10; approved design).
 * The first test uses the demo as it is; the others answer with `routeDemo`, so each estado and each
 * failure can be shown, and Playwright's clock skips the 2, 4, 8 and 16 s waits.
 */
import type { Page } from '@playwright/test'
import { expect, test } from '@nuxt/test-utils/playwright'
import type { Invoice } from '@ecf/shared'
import { routeDemo } from '../../../playwright/demo'
import { signIn } from '../../../playwright/sign-in'
import { emittedInvoice } from '../app/facturas/fixtures'

test.beforeEach(async ({ context, baseURL }) => {
  await signIn(context, baseURL)
})

const invoice = emittedInvoice()
const PENDING = { status: 'en-proceso', messages: [], sequenceUsed: true }

type Answer = { status: number; json: unknown }

/** Answers the invoice and its estado; `estado` says what each query gets. Counts the queries. */
async function answer(
  page: Page,
  shown: Invoice,
  estado: () => Answer | Promise<Answer>,
) {
  const queries = { count: 0 }
  await routeDemo(page, `**/api/facturas/${shown.id}`, (route) =>
    route.fulfill({ json: shown }),
  )
  await routeDemo(page, `**/api/facturas/${shown.id}/estado`, async (route) => {
    queries.count++
    return route.fulfill(await estado())
  })
  return queries
}

/**
 * Moves the fake clock one second at a time until the query number `count` is made. The next wait only
 * starts once the previous answer arrives, so one long jump could run before it exists. The exact waits
 * are pinned by the unit tests.
 */
async function waitForQuery(
  page: Page,
  queries: { count: number },
  count: number,
) {
  await expect
    .poll(
      async () => {
        await page.clock.runFor(1000)
        return queries.count
      },
      // Short, fixed intervals: the longest wait needs sixteen steps.
      { intervals: [100], timeout: 15_000 },
    )
    .toBe(count)
}

test('a sample rejected e-CF shows its badge and the reasons (S1, S2, S10)', async ({
  page,
  goto,
}) => {
  await goto('/facturas?status=rechazado', { waitUntil: 'hydration' })
  await page
    .getByRole('cell', { name: /^E3\d{11}$/ })
    .first()
    .click()

  await expect(page.getByText('Comprobante rechazado.')).toBeVisible()
  await expect(
    page
      .getByRole('listitem')
      .filter({ hasText: 'Código 1: Mensaje de ejemplo' }),
  ).toBeVisible()
  await expect(page.getByText('Rechazado', { exact: true })).toBeVisible()
})

test('a conditionally accepted e-CF shows no DGII messages (S10)', async ({
  page,
  goto,
}) => {
  const shown = emittedInvoice({
    status: 'aceptado-condicional',
    messages: [{ code: 3, value: 'Mensaje de ejemplo' }],
  })
  const queries = await answer(page, shown, () => ({
    status: 200,
    json: PENDING,
  }))

  await goto(`/facturas/${shown.id}`, { waitUntil: 'hydration' })

  await expect(page.getByText('Aceptado condicional.')).toBeVisible()
  await expect(page.getByText('Código 3')).toHaveCount(0)
  expect(queries.count).toBe(0)
})

test('asks while "en proceso" and shows the answer when it arrives (S7, S9)', async ({
  page,
  goto,
}) => {
  let result = PENDING
  const queries = await answer(page, invoice, () => ({
    status: 200,
    json: result,
  }))
  await page.clock.install()
  await goto(`/facturas/${invoice.id}`, { waitUntil: 'hydration' })

  await expect(page.getByText('Consultando el estado…')).toBeVisible()
  result = { ...PENDING, status: 'aceptado' }
  await page.clock.runFor(2000)

  await expect(page.getByText('Comprobante aceptado.')).toBeVisible()
  await expect(page.getByText('Aceptado', { exact: true })).toBeVisible()
  expect(queries.count).toBe(1)
})

test('after four tries it offers "Consultar de nuevo", which asks once (S7)', async ({
  page,
  goto,
}) => {
  const queries = await answer(page, invoice, () => ({
    status: 200,
    json: PENDING,
  }))
  await page.clock.install()
  await goto(`/facturas/${invoice.id}`, { waitUntil: 'hydration' })
  await expect(page.getByText('Consultando el estado…')).toBeVisible()

  for (const count of [1, 2, 3, 4]) await waitForQuery(page, queries, count)

  const retry = page.getByRole('button', { name: 'Consultar de nuevo' })
  await expect(
    page.getByText('Vuelve a consultar en un momento.'),
  ).toBeVisible()
  await retry.click()

  await expect.poll(() => queries.count).toBe(5)
  await expect(retry).toBeVisible()
  await page.clock.runFor(60_000)
  expect(queries.count).toBe(5)
})

test('shows a toast that closes by itself only when the last try fails (S8)', async ({
  page,
  goto,
}) => {
  const queries = await answer(page, invoice, () => ({ status: 500, json: {} }))
  await page.clock.install()
  await goto(`/facturas/${invoice.id}`, { waitUntil: 'hydration' })
  await expect(page.getByText('Consultando el estado…')).toBeVisible()
  const toast = page.getByText('No pudimos consultar el estado.')

  for (const count of [1, 2, 3]) await waitForQuery(page, queries, count)
  await expect(toast).toHaveCount(0)
  await waitForQuery(page, queries, 4)

  await expect(toast.first()).toBeVisible()
  await page.clock.runFor(10_000)
  await expect(toast).toHaveCount(0)
})

test('"Consultar de nuevo" keeps the keyboard focus while it asks (ADR 0197)', async ({
  page,
  goto,
}) => {
  let release: (() => void) | undefined
  let held = false
  const queries = await answer(page, invoice, async () => {
    if (held) await new Promise<void>((resolve) => (release = resolve))
    return { status: 200, json: PENDING }
  })
  await page.clock.install()
  await goto(`/facturas/${invoice.id}`, { waitUntil: 'hydration' })
  await expect(page.getByText('Consultando el estado…')).toBeVisible()
  for (const count of [1, 2, 3, 4]) await waitForQuery(page, queries, count)

  held = true
  const retry = page.getByRole('button', { name: 'Consultar de nuevo' })
  await retry.focus()
  await page.keyboard.press('Enter')
  await expect(retry).toHaveAttribute('aria-disabled', 'true')
  await expect(retry).toBeFocused()
  await page.keyboard.press('Enter')
  await expect.poll(() => queries.count).toBe(5)

  release?.()
  await expect(retry).not.toHaveAttribute('aria-disabled', 'true')
  await expect(retry).toBeFocused()
  expect(queries.count).toBe(5)
})
