/**
 * The lines editor and the totals panel of "Nueva factura" (T8 of `odd/tasks/crear-factura-31-32.md`:
 * S1, S2, S4, S9–S11; ADRs 0048, 0051, 0056, 0143, 0144, 0152, 0155, 0156). The client and service lists are
 * answered with `routeDemo`, so the tests do not depend on the demo's data.
 */
import type { Page } from '@playwright/test'
import { expect, test } from '@nuxt/test-utils/playwright'
import { routeDemo } from '../../../playwright/demo'
import { signIn } from '../../../playwright/sign-in'
import { SEED_CLIENTES } from '../../../demo/clientes-seed'
import { SEED_SERVICIOS } from '../../../demo/servicios-seed'

test.beforeEach(async ({ context, baseURL, page }) => {
  await signIn(context, baseURL)
  await routeDemo(page, '**/api/clientes', (route) => route.fulfill({ json: SEED_CLIENTES }))
  await routeDemo(page, '**/api/servicios', (route) => route.fulfill({ json: SEED_SERVICIOS }))
})

const rows = (page: Page) => page.getByRole('table', { name: 'Líneas de la factura' }).locator('tbody tr')
const summary = (page: Page) => page.getByRole('complementary', { name: 'Resumen' })

async function typeLine(page: Page, index: number, name: string, quantity: string, price: string, rate: string) {
  const row = rows(page).nth(index)
  await row.getByRole('combobox', { name: 'Servicio', exact: true }).fill(name)
  await row.getByRole('textbox', { name: 'Cantidad' }).fill(quantity)
  await row.getByRole('textbox', { name: 'Precio sin ITBIS' }).fill(price)
  await row.getByRole('combobox', { name: 'Tasa de ITBIS' }).click()
  await page.getByRole('option', { name: rate, exact: true }).click()
}

test('starts with one line and adds lines up to the counter (ADR 0143)', async ({ page, goto }) => {
  await goto('/facturas/nueva', { waitUntil: 'hydration' })
  await expect(rows(page)).toHaveCount(1)
  await expect(page.getByText('1 de 100 líneas')).toBeVisible()

  await page.getByRole('button', { name: 'Agregar línea' }).click()
  await expect(rows(page)).toHaveCount(2)
  await expect(page.getByText('2 de 100 líneas')).toBeVisible()

  await rows(page).nth(1).getByRole('button', { name: 'Quitar línea' }).click()
  await expect(rows(page)).toHaveCount(1)
})

test('a typed line computes its amount and the totals: 4,000 × 1.5 + 18 % = 7,080.00', async ({ page, goto }) => {
  await goto('/facturas/nueva', { waitUntil: 'hydration' })
  await typeLine(page, 0, 'Soporte técnico por hora', '1.5', '4000', '18 %')

  await expect(rows(page).first().getByText('6,000.00')).toBeVisible()
  await expect(summary(page).getByText('Gravado 18 %')).toBeVisible()
  await expect(summary(page).getByText('1,080.00')).toBeVisible()
  await expect(summary(page).getByText('RD$ 7,080.00')).toBeVisible()
})

test('a typed line offers Servicio/Bien and "Guardar en el catálogo al emitir" (ADRs 0144, 0152)', async ({ page, goto }) => {
  await goto('/facturas/nueva', { waitUntil: 'hydration' })
  const row = rows(page).first()
  await expect(row.getByRole('combobox', { name: 'Bien o servicio' })).toHaveText(/Servicio/)
  await expect(row.getByRole('checkbox', { name: 'Guardar en el catálogo al emitir' })).not.toBeChecked()
})

test('choosing a catalog service fills the line, hides the typed-line options and stays editable (ADRs 0048, 0156)', async ({ page, goto }) => {
  await goto('/facturas/nueva', { waitUntil: 'hydration' })
  const row = rows(page).first()
  await row.getByRole('combobox', { name: 'Servicio', exact: true }).fill('Consultoría')
  await page.getByRole('option', { name: /Consultoría contable por hora/ }).click()

  await expect(row.getByRole('textbox', { name: 'Precio sin ITBIS' })).toHaveValue('2,500.00')
  await expect(row.getByText('2,500.00', { exact: true })).toBeVisible()
  await expect(row.getByRole('checkbox', { name: 'Guardar en el catálogo al emitir' })).toHaveCount(0)

  await row.getByRole('textbox', { name: 'Precio sin ITBIS' }).fill('3000')
  await expect(row.getByText('3,000.00', { exact: true })).toBeVisible()
})

test('discounts: the switch shows the column, and turning it off erases them (ADRs 0056, 0155)', async ({ page, goto }) => {
  await goto('/facturas/nueva', { waitUntil: 'hydration' })
  await typeLine(page, 0, 'Mantenimiento mensual', '1', '26500', '18 %')
  await expect(page.getByRole('columnheader', { name: 'Descuento' })).toHaveCount(0)

  await page.getByRole('switch', { name: 'Aplicar descuentos' }).click()
  await rows(page).first().getByRole('textbox', { name: 'Descuento' }).fill('10')
  await expect(rows(page).first().getByText('−2,650.00')).toBeVisible()
  await expect(rows(page).first().getByText('23,850.00')).toBeVisible()

  await page.getByRole('switch', { name: 'Aplicar descuentos' }).click()
  await expect(rows(page).first().getByText('26,500.00', { exact: true })).toBeVisible()
  await page.getByRole('switch', { name: 'Aplicar descuentos' }).click()
  await expect(rows(page).first().getByRole('textbox', { name: 'Descuento' })).toHaveValue('')
})
