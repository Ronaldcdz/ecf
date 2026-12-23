/**
 * "Emitir factura" and the emitted invoice page (T9 of `odd/tasks/crear-factura-31-32.md`: S3, S5, S15;
 * approved design "Factura emitida"). Emitting goes through the demo, which assigns the e-NCF; the error
 * cases answer with `routeDemo`.
 */
import type { Page } from '@playwright/test'
import { expect, test } from '@nuxt/test-utils/playwright'
import { routeDemo } from '../../../playwright/demo'
import { signIn } from '../../../playwright/sign-in'
import { SEED_CLIENTES } from '../../../demo/clientes-seed'

const FIRST = SEED_CLIENTES[0]!
const MISSING_ID = '00000000-0000-4000-9000-00000000dead'

test.beforeEach(async ({ context, baseURL }) => {
  await signIn(context, baseURL)
})

async function chooseClient(page: Page) {
  await page.getByPlaceholder('Buscar por nombre, RNC o cédula').fill(FIRST.businessName.slice(0, 8))
  await page.getByRole('option', { name: FIRST.businessName }).click()
}

async function typeLine(page: Page) {
  const row = page.getByRole('table', { name: 'Líneas de la factura' }).locator('tbody tr').first()
  await row.getByRole('combobox', { name: 'Servicio', exact: true }).fill('Soporte técnico por hora')
  await row.getByRole('textbox', { name: 'Cantidad' }).fill('1.5')
  await row.getByRole('textbox', { name: 'Precio sin ITBIS' }).fill('4000')
  await row.getByRole('combobox', { name: 'Tasa de ITBIS' }).click()
  await page.getByRole('option', { name: '18 %', exact: true }).click()
}

/** The invoice document; roles skip its hidden print copy. */
const sheet = (page: Page) => page.getByRole('article', { name: 'Página 1 de 1' })

const emit = (page: Page) => page.getByRole('button', { name: 'Emitir factura' }).click()

test('emits a 31 and opens its page with the e-NCF, the data, the lines and the totals (S5)', async ({ page, goto }) => {
  await goto('/facturas/nueva', { waitUntil: 'hydration' })
  await chooseClient(page)
  await typeLine(page)
  await emit(page)

  await expect(page).toHaveURL(/\/facturas\/[0-9a-f-]{36}$/)
  await expect(page.getByRole('status').getByText('En proceso.')).toBeVisible()
  const encf = page.getByRole('navigation', { name: 'Ruta' }).getByRole('heading', { level: 1 })
  await expect(encf).toHaveText(/^E31\d{10}$/)
  await expect(sheet(page).getByText('Factura de Crédito Fiscal Electrónica')).toBeVisible()
  await expect(sheet(page).getByText((await encf.textContent())!.trim(), { exact: true })).toBeVisible()
  await expect(sheet(page).getByText('Fecha de vencimiento')).toBeVisible()

  const buyer = sheet(page).getByRole('region', { name: 'Comprador' })
  await expect(buyer.getByText(FIRST.businessName)).toBeVisible()
  await expect(buyer).toContainText('1-01-12345-6')
  await expect(sheet(page).getByRole('cell', { name: 'Soporte técnico por hora' })).toBeVisible()
  await expect(sheet(page).getByRole('cell', { name: 'RD$ 7,080.00' })).toBeVisible()
  await expect(page.getByRole('button', { name: 'Imprimir' })).toBeEnabled()
})

test('emits a 32 with no client: the sheet has no buyer and no sequence expiry (ADRs 0049, 0055)', async ({ page, goto }) => {
  await goto('/facturas/nueva', { waitUntil: 'hydration' })
  await page.getByRole('combobox', { name: 'Tipo de comprobante' }).click()
  await page.getByRole('option', { name: '32 · Consumo' }).click()
  await typeLine(page)
  await emit(page)

  await expect(sheet(page).getByText('Factura de Consumo Electrónica')).toBeVisible()
  await expect(sheet(page).getByRole('region', { name: 'Comprador' })).toHaveCount(0)
  await expect(sheet(page).getByText('Fecha de vencimiento')).toHaveCount(0)
  await expect(page.getByRole('navigation', { name: 'Ruta' }).getByRole('heading', { level: 1 })).toHaveText(/^E32\d{10}$/)
})

test('an emitted invoice is still there after reloading, on its page and in the list (publicar-demo-mvp S5)', async ({ page, goto }) => {
  await goto('/facturas/nueva', { waitUntil: 'hydration' })
  await chooseClient(page)
  await typeLine(page)
  await emit(page)

  await expect(page).toHaveURL(/\/facturas\/[0-9a-f-]{36}$/)
  const heading = page.getByRole('navigation', { name: 'Ruta' }).getByRole('heading', { level: 1 })
  await expect(heading).toHaveText(/^E31\d{10}$/)
  const encf = (await heading.textContent())!.trim()

  await page.reload()
  await expect(heading).toHaveText(encf)

  await goto('/facturas', { waitUntil: 'hydration' })
  await expect(page.getByRole('row').filter({ hasText: encf })).toContainText(FIRST.businessName)
})

test('does not send an invalid invoice: the client is missing on 31 and a line has no price (S3)', async ({ page, goto }) => {
  let posts = 0
  await routeDemo(page, '**/api/facturas', (route) => {
    posts++
    return route.continue()
  })
  await goto('/facturas/nueva', { waitUntil: 'hydration' })
  await emit(page)

  await expect(page.getByText('Falta el cliente para emitir.')).toBeVisible()
  await expect(page).toHaveURL(/\/facturas\/nueva$/)
  expect(posts).toBe(0)

  await chooseClient(page)
  await expect(page.getByText('Falta el cliente para emitir.')).toHaveCount(0)
})

test('shows the server error in the panel and keeps the invoice', async ({ page, goto }) => {
  await routeDemo(page, '**/api/facturas', (route) => route.fulfill({ status: 500, json: {} }))
  await goto('/facturas/nueva', { waitUntil: 'hydration' })
  await chooseClient(page)
  await typeLine(page)
  await emit(page)

  await expect(page.getByText('No pudimos emitir la factura. Inténtalo de nuevo.')).toBeVisible()
  await expect(page).toHaveURL(/\/facturas\/nueva$/)
  await expect(page.getByRole('textbox', { name: 'Precio sin ITBIS' })).toHaveValue('4000')
})

test('an invoice that does not exist shows its message and a way back (S15)', async ({ page, goto }) => {
  await goto(`/facturas/${MISSING_ID}`, { waitUntil: 'hydration' })
  await expect(page.getByText('No existe esa factura.')).toBeVisible()
  await page.getByRole('link', { name: 'Ver facturas' }).click()
  await expect(page).toHaveURL(/\/facturas$/)
})

test('a load error offers "Reintentar", which loads the invoice (S15)', async ({ page, goto }) => {
  let fail = true
  await routeDemo(page, `**/api/facturas/${MISSING_ID}`, (route) =>
    fail ? route.fulfill({ status: 500, json: {} }) : route.continue(),
  )
  await goto(`/facturas/${MISSING_ID}`, { waitUntil: 'hydration' })
  await expect(page.getByText('No pudimos cargar la factura. Inténtalo de nuevo.')).toBeVisible()
  fail = false
  await page.getByRole('button', { name: 'Reintentar' }).click()
  await expect(page.getByText('No existe esa factura.')).toBeVisible()
})
