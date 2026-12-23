/**
 * The emitted invoice page with the invoice document (T8 of `odd/tasks/vista-previa-de-la-factura.md`: S3, S7,
 * S8; board design/vista-previa-factura/05-factura-emitida.html). The sheet text exists twice in the DOM (the
 * hidden print copy), so the checks go through roles, which skip hidden elements.
 */
import type { Page } from '@playwright/test'
import { expect, test } from '@nuxt/test-utils/playwright'
import type { Invoice } from '@ecf/shared'
import { routeDemo } from '../../../playwright/demo'
import { signIn } from '../../../playwright/sign-in'
import { emittedInvoice } from '../app/facturas/fixtures'

const MARK = 'Vista previa — No válido como comprobante fiscal hasta tener código QR.'

test.beforeEach(async ({ context, baseURL, page }) => {
  await signIn(context, baseURL)
  // `window.print()` would block the headless browser; count the calls instead.
  await page.addInitScript(() => {
    const counter = { calls: 0 }
    Object.assign(window, { __printCalls: counter })
    window.print = () => {
      counter.calls++
    }
  })
})

const printCalls = (page: Page) =>
  page.evaluate(() => (window as unknown as { __printCalls: { calls: number } }).__printCalls.calls)
const sheets = (page: Page) => page.getByRole('article', { name: /^Página \d+ de \d+$/ })
const printButton = (page: Page) => page.getByRole('button', { name: 'Imprimir' })

/** Answers the invoice with a final estado, so the page asks nothing else. */
async function answer(page: Page, overrides: Partial<Invoice> = {}) {
  const invoice = emittedInvoice({ status: 'aceptado', ...overrides })
  await routeDemo(page, `**/api/facturas/${invoice.id}`, (route) => route.fulfill({ json: invoice }))
  return invoice
}

test('the sheet shows the e-NCF and the not-valid mark, with the payment terms above it (S3, S8, ADR 0214)', async ({
  page,
  goto,
}) => {
  const invoice = await answer(page, { paymentType: 2, paymentDueDate: '2027-01-03' })
  await goto(`/facturas/${invoice.id}`, { waitUntil: 'hydration' })

  const sheet = sheets(page)
  await expect(sheet).toHaveCount(1)
  await expect(sheet.getByText(MARK)).toBeVisible()
  await expect(sheet.getByText(invoice.encf, { exact: true })).toBeVisible()
  await expect(sheet.getByText('Comercial Ejemplo SRL', { exact: true })).toBeVisible()
  await expect(sheet.getByText('Se asigna al emitir')).toHaveCount(0)

  await expect(page.getByText('Crédito, hasta el 03/01/2027')).toBeVisible()
  await expect(page.getByText('01 · Ingresos por operaciones (No financieros)')).toBeVisible()
  // The terms are outside the sheet, so they are never printed.
  await expect(sheet.getByText('Crédito, hasta el')).toHaveCount(0)
})

test('"Imprimir" calls window.print(), and the old notice is gone (S7)', async ({ page, goto }) => {
  const invoice = await answer(page)
  await goto(`/facturas/${invoice.id}`, { waitUntil: 'hydration' })

  await expect(printButton(page)).toBeEnabled()
  await expect(page.getByText('estará disponible al conectar el proveedor de e-CF')).toHaveCount(0)
  expect(await printCalls(page)).toBe(0)
  await printButton(page).click()
  expect(await printCalls(page)).toBe(1)
})

test('on paper there are only the sheets: no layout, estado, actions or terms (S7, S10)', async ({ page, goto }) => {
  const [line] = emittedInvoice().lines
  const invoice = await answer(page, { lines: Array.from({ length: 13 }, () => line!) })
  await goto(`/facturas/${invoice.id}`, { waitUntil: 'hydration' })
  await expect(sheets(page)).toHaveCount(2)

  await page.emulateMedia({ media: 'print' })
  await expect(page.locator('.invoice-print article')).toHaveCount(2)
  await expect(page.locator('.invoice-print').getByText(MARK).first()).toBeVisible()
  await expect(printButton(page)).toBeHidden()
  await expect(page.getByText('Comprobante aceptado.')).toBeHidden()
  await expect(page.getByText('Contado')).toBeHidden()
  await expect(page.getByRole('navigation', { name: 'Ruta' })).toBeHidden()
})

test('on a phone the sheet scales to the screen, with no sideways scroll', async ({ page, goto }) => {
  await page.setViewportSize({ width: 390, height: 844 })
  const invoice = await answer(page)
  await goto(`/facturas/${invoice.id}`, { waitUntil: 'hydration' })

  await expect(sheets(page)).toBeVisible()
  await expect.poll(async () => (await sheets(page).boundingBox())!.width).toBeLessThanOrEqual(390)
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)
  expect(overflow).toBeLessThanOrEqual(0)
  await expect(printButton(page)).toBeVisible()
})
