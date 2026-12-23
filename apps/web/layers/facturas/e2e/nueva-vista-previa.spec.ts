/**
 * The "Vista previa" modal of "Nueva factura" (T7 of `odd/tasks/vista-previa-de-la-factura.md`: S3, S4, S7;
 * boards design/vista-previa-factura/04-modal-vista-previa.html and 06-modal-movil.html). The sheet text exists
 * twice in the DOM (the hidden print copy), so the checks go through roles, which skip hidden elements.
 */
import type { Page } from '@playwright/test'
import { expect, test } from '@nuxt/test-utils/playwright'
import { routeDemo } from '../../../playwright/demo'
import { signIn } from '../../../playwright/sign-in'
import { SEED_CLIENTES } from '../../../demo/clientes-seed'
import { SEED_SERVICIOS } from '../../../demo/servicios-seed'

const FIRST = SEED_CLIENTES[0]!

test.beforeEach(async ({ context, baseURL, page }) => {
  await signIn(context, baseURL)
  await routeDemo(page, '**/api/clientes', (route) => route.fulfill({ json: SEED_CLIENTES }))
  await routeDemo(page, '**/api/servicios', (route) => route.fulfill({ json: SEED_SERVICIOS }))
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
const dialog = (page: Page) => page.getByRole('dialog', { name: 'Vista previa' })
const sheet = (page: Page) => dialog(page).getByRole('article', { name: 'Página 1 de 1' })
const openPreview = (page: Page) => page.getByRole('button', { name: 'Vista previa' }).click()

async function fillInvoice(page: Page) {
  await page.getByPlaceholder('Buscar por nombre, RNC o cédula').fill(FIRST.businessName.slice(0, 8))
  await page.getByRole('option', { name: FIRST.businessName }).click()
  const row = page.getByRole('table', { name: 'Líneas de la factura' }).locator('tbody tr').first()
  await row.getByRole('combobox', { name: 'Servicio', exact: true }).fill('Soporte técnico por hora')
  await row.getByRole('textbox', { name: 'Cantidad' }).fill('1.5')
  await row.getByRole('textbox', { name: 'Precio sin ITBIS' }).fill('4000')
  await row.getByRole('combobox', { name: 'Tasa de ITBIS' }).click()
  await page.getByRole('option', { name: '18 %', exact: true }).click()
}

test('the button opens the document with the draft data and no e-NCF yet (S3, S4)', async ({ page, goto }) => {
  await goto('/facturas/nueva', { waitUntil: 'hydration' })
  await fillInvoice(page)
  await openPreview(page)

  await expect(dialog(page)).toBeVisible()
  await expect(dialog(page).getByText('Así quedará la factura. El e-NCF se asigna al emitir.')).toBeVisible()
  await expect(sheet(page)).toBeVisible()
  await expect(sheet(page).getByText('BORRADOR — Sin e-NCF. No válido como comprobante fiscal.')).toBeVisible()
  await expect(sheet(page).getByText('Factura de Crédito Fiscal Electrónica')).toBeVisible()
  // The e-NCF and the sequence expiry are assigned on emitting (ADR 0055).
  await expect(sheet(page).getByText('Se asigna al emitir')).toHaveCount(2)
  await expect(sheet(page).getByText('Comercial Ejemplo SRL', { exact: true })).toBeVisible()
  await expect(sheet(page).getByRole('region', { name: 'Comprador' }).getByText(FIRST.businessName)).toBeVisible()
  await expect(sheet(page).getByRole('cell', { name: 'Soporte técnico por hora' })).toBeVisible()
  await expect(sheet(page).getByRole('cell', { name: 'RD$ 7,080.00' })).toBeVisible()
})

test('closing returns to the form with the data unchanged (S4)', async ({ page, goto }) => {
  await goto('/facturas/nueva', { waitUntil: 'hydration' })
  await fillInvoice(page)
  const price = page.getByRole('textbox', { name: 'Precio sin ITBIS' })
  const summary = page.getByRole('complementary', { name: 'Resumen' })

  // Each way out: "Volver a editar", the "Cerrar" button and Escape.
  await openPreview(page)
  await dialog(page).getByRole('button', { name: 'Volver a editar' }).click()
  await expect(dialog(page)).toHaveCount(0)

  await openPreview(page)
  await dialog(page).getByRole('button', { name: 'Cerrar' }).click()
  await expect(dialog(page)).toHaveCount(0)

  await openPreview(page)
  await expect(dialog(page)).toBeVisible()
  await page.keyboard.press('Escape')
  await expect(dialog(page)).toHaveCount(0)

  await expect(price).toHaveValue('4000')
  await expect(page.getByRole('textbox', { name: 'Cantidad' })).toHaveValue('1.5')
  await expect(page.getByText(FIRST.businessName)).toBeVisible()
  await expect(summary.getByText('RD$ 7,080.00')).toBeVisible()
  await expect(page).toHaveURL(/\/facturas\/nueva$/)
})

test('"Imprimir" calls window.print() (S7)', async ({ page, goto }) => {
  await goto('/facturas/nueva', { waitUntil: 'hydration' })
  await fillInvoice(page)
  await openPreview(page)
  expect(await printCalls(page)).toBe(0)

  await dialog(page).getByRole('button', { name: 'Imprimir' }).click()
  expect(await printCalls(page)).toBe(1)
  // The modal stays open after printing.
  await expect(dialog(page)).toBeVisible()
})

test('an untouched form still opens a draft sheet with no lines', async ({ page, goto }) => {
  await goto('/facturas/nueva', { waitUntil: 'hydration' })
  await openPreview(page)

  await expect(sheet(page).getByText('BORRADOR — Sin e-NCF. No válido como comprobante fiscal.')).toBeVisible()
  await expect(sheet(page).getByRole('region', { name: 'Comprador' })).toHaveCount(0)
  await expect(sheet(page).getByRole('table', { name: 'Detalle de bienes o servicios' }).locator('tbody tr')).toHaveCount(0)
  await expect(sheet(page).getByRole('cell', { name: 'RD$ 0.00' })).toBeVisible()
})

test('the modal says how many incomplete lines are not on the sheet (ADR 0212)', async ({ page, goto }) => {
  await goto('/facturas/nueva', { waitUntil: 'hydration' })
  await fillInvoice(page)
  const rows = page.getByRole('table', { name: 'Líneas de la factura' }).locator('tbody tr')
  const addLine = page.getByRole('button', { name: 'Agregar línea' }).first()

  // A blank row nobody touched is not an incomplete line.
  await addLine.click()
  await expect(rows).toHaveCount(2)
  await openPreview(page)
  await expect(sheet(page)).toBeVisible()
  await expect(dialog(page).getByText('no se muestra')).toHaveCount(0)
  await dialog(page).getByRole('button', { name: 'Volver a editar' }).click()

  // With a price but no ITBIS rate, it is left out of the sheet and the modal says so.
  await rows.nth(1).getByRole('textbox', { name: 'Precio sin ITBIS' }).fill('500')
  await openPreview(page)
  await expect(dialog(page).getByText('1 línea incompleta no se muestra.')).toBeVisible()
  // Only the icon is yellow: yellow text on its own tint is below WCAG AA in light mode.
  const notice = dialog(page).locator('[data-slot="root"]', { hasText: '1 línea incompleta' }).last()
  await expect(notice.locator('[data-slot="icon"]')).toHaveClass(/text-warning/)
  await expect(notice.locator('[data-slot="title"]')).not.toHaveClass(/text-warning/)
  await expect(notice).not.toHaveClass(/text-warning/)
  // The notice belongs to the modal, not to the sheet, so it is never printed.
  await expect(sheet(page).getByText('no se muestra')).toHaveCount(0)
  await expect(
    sheet(page).getByRole('table', { name: 'Detalle de bienes o servicios' }).locator('tbody tr'),
  ).toHaveCount(1)
})

test('on a phone the sheet scales to the screen and the actions sit in the bottom dock (board 06)', async ({
  page,
  goto,
}) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await goto('/facturas/nueva', { waitUntil: 'hydration' })
  await fillInvoice(page)
  await openPreview(page)

  await expect(sheet(page)).toBeVisible()
  const box = await sheet(page).boundingBox()
  expect(box).not.toBeNull()
  expect(box!.width).toBeLessThanOrEqual(390)
  expect(box!.x).toBeGreaterThanOrEqual(0)
  // No sideways scroll inside the viewer.
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)
  expect(overflow).toBeLessThanOrEqual(0)

  await expect(dialog(page).getByRole('button', { name: 'Imprimir' })).toBeVisible()
  await expect(dialog(page).getByRole('button', { name: 'Volver a editar' })).toBeVisible()
  await dialog(page).getByRole('button', { name: 'Imprimir' }).click()
  expect(await printCalls(page)).toBe(1)
})
