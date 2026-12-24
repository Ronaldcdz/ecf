/**
 * The header of "Nueva factura" (T7 of `odd/tasks/crear-factura-31-32.md`: S1, S4, S8, S15; ADRs 0049, 0050,
 * 0052, 0141, 0154). The client list is answered with `routeDemo`, so the tests do not depend on the demo's data.
 */
import { expect, test } from '@nuxt/test-utils/playwright'
import { routeDemo, unrouteDemo } from '../../../playwright/demo'
import { signIn } from '../../../playwright/sign-in'
import { SEED_CLIENTES } from '../../../demo/clientes-seed'

const CLIENTES_URL = '**/api/clientes'
const FIRST = SEED_CLIENTES[0]!

test.beforeEach(async ({ context, baseURL, page }) => {
  await signIn(context, baseURL)
  await routeDemo(page, CLIENTES_URL, (route) =>
    route.fulfill({ json: SEED_CLIENTES }),
  )
})

test('opens from the Facturas page and shows the path Facturas › Nueva factura (ADRs 0040, 0154)', async ({
  page,
  goto,
}) => {
  await goto('/facturas', { waitUntil: 'hydration' })
  await page.getByRole('link', { name: 'Nueva factura' }).click()

  await expect(page).toHaveURL(/\/facturas\/nueva$/)
  const path = page.getByRole('navigation', { name: 'Ruta' })
  await expect(path.getByRole('link', { name: 'Facturas' })).toHaveAttribute(
    'href',
    '/facturas',
  )
  await expect(
    path.getByRole('heading', { level: 1, name: 'Nueva factura' }),
  ).toBeVisible()
})

test('hides Gratuito on 31 and shows it on 32 (Formato field 9, p. 8)', async ({
  page,
  goto,
}) => {
  await goto('/facturas/nueva', { waitUntil: 'hydration' })
  const payment = page.getByRole('group', { name: 'Tipo de pago' })
  await expect(payment.getByRole('button')).toHaveText(['Contado', 'Crédito'])

  await page.getByRole('combobox', { name: 'Tipo de comprobante' }).click()
  await page.getByRole('option', { name: '32 · Consumo' }).click()
  await expect(payment.getByRole('button')).toHaveText([
    'Contado',
    'Crédito',
    'Gratuito',
  ])
})

test('asks the payment due date only on a credit sale (field 10, p. 8)', async ({
  page,
  goto,
}) => {
  await goto('/facturas/nueva', { waitUntil: 'hydration' })
  await expect(page.getByText('Fecha límite de pago')).toHaveCount(0)

  await page.getByRole('button', { name: 'Crédito' }).click()
  await expect(page.getByRole('button', { name: 'Crédito' })).toHaveAttribute(
    'aria-pressed',
    'true',
  )
  await expect(page.getByText('Fecha límite de pago')).toBeVisible()
})

test('marks the client required on 31 and optional on 32, with its help (ADR 0049)', async ({
  page,
  goto,
}) => {
  await goto('/facturas/nueva', { waitUntil: 'hydration' })
  const cliente = page.getByRole('region', { name: 'Cliente' })
  await expect(cliente.getByText('(opcional)', { exact: true })).toHaveCount(0)

  await page.getByRole('combobox', { name: 'Tipo de comprobante' }).click()
  await page.getByRole('option', { name: '32 · Consumo' }).click()
  await expect(cliente.getByText('(opcional)', { exact: true })).toBeVisible()
  await expect(
    cliente.getByText('Obligatorio en facturas desde RD$250,000.00.'),
  ).toBeVisible()
})

test('finds a client by name, shows it with its document, and lets the user change it', async ({
  page,
  goto,
}) => {
  await goto('/facturas/nueva', { waitUntil: 'hydration' })
  const search = page.getByPlaceholder('Buscar por nombre, RNC o cédula')
  await search.fill(FIRST.businessName.slice(0, 8))
  await page.getByRole('option', { name: FIRST.businessName }).click()

  await expect(page.getByText(FIRST.businessName)).toBeVisible()
  await expect(page.getByText('RNC 1-01-12345-6')).toBeVisible()
  // Choosing clears "Elige el cliente." that the search showed when it lost the focus.
  await expect(page.getByText('Elige el cliente.')).toHaveCount(0)
  await page.getByRole('button', { name: 'Cambiar cliente' }).click()
  await expect(search).toBeVisible()
})

test('shows an error with "Reintentar" when the clients cannot load (S15, ADR 0108)', async ({
  page,
  goto,
}) => {
  await routeDemo(page, CLIENTES_URL, (route) =>
    route.fulfill({ status: 500, json: {} }),
  )
  await goto('/facturas/nueva', { waitUntil: 'hydration' })

  await expect(
    page.getByRole('alert').getByText('No se pudieron cargar los clientes'),
  ).toBeVisible()
  await unrouteDemo(page, CLIENTES_URL)
  await routeDemo(page, CLIENTES_URL, (route) =>
    route.fulfill({ json: SEED_CLIENTES }),
  )
  await page.getByRole('button', { name: 'Reintentar' }).click()
  await expect(
    page.getByPlaceholder('Buscar por nombre, RNC o cédula'),
  ).toBeVisible()
})

test('keeps the type and payment fields inside their cards on a narrow phone', async ({
  page,
  goto,
}) => {
  await page.setViewportSize({ width: 320, height: 700 })
  await goto('/facturas/nueva', { waitUntil: 'hydration' })

  const type = page.getByRole('region', { name: 'Tipo de comprobante' })
  const typeBox = (await type.boundingBox())!
  for (const field of [
    type.getByRole('button', { name: 'Abrir calendario' }),
    type.getByRole('combobox', { name: 'Tipo de ingreso' }),
  ]) {
    const box = (await field.boundingBox())!
    expect(box.x + box.width).toBeLessThan(typeBox.x + typeBox.width)
  }

  const method = page.getByRole('combobox', { name: /Forma de pago/ })
  const { width } = (await method.boundingBox())!
  await method.click()
  await page
    .getByRole('option', { name: 'Cheque, transferencia o depósito' })
    .click()
  await expect(method).toContainText('Cheque, transferencia o depósito')
  expect((await method.boundingBox())!.width).toBe(width)
})
