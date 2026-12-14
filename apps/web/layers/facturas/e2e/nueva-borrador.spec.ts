/**
 * The invoice draft (T10 of `odd/tasks/crear-factura-31-32.md`: S12, S13; ADRs 0146–0148, 0150, 0157):
 * saved while typing, asked about before restoring, decided when leaving, deleted on emit and on logout.
 */
import type { Page } from '@playwright/test'
import { expect, test } from '@nuxt/test-utils/playwright'
import { signIn } from '../../../playwright/sign-in'
import { SEED_CLIENTES } from '../../../server/utils/clientes-seed'

const FIRST = SEED_CLIENTES[0]!

test.beforeEach(async ({ context, baseURL }) => {
  await signIn(context, baseURL)
})

const draftDialog = (page: Page) => page.getByRole('dialog', { name: 'Tienes una factura sin emitir' })
const leaveDialog = (page: Page) => page.getByRole('dialog', { name: '¿Salir sin emitir la factura?' })
const firstRow = (page: Page) => page.getByRole('table', { name: 'Líneas de la factura' }).locator('tbody tr').first()

async function fillInvoice(page: Page) {
  await page.getByPlaceholder('Buscar por nombre, RNC o cédula').fill(FIRST.businessName.slice(0, 8))
  await page.getByRole('option', { name: FIRST.businessName }).click()
  const row = firstRow(page)
  await row.getByRole('combobox', { name: 'Servicio', exact: true }).fill('Soporte técnico por hora')
  await row.getByRole('textbox', { name: 'Cantidad' }).fill('1.5')
  await row.getByRole('textbox', { name: 'Precio sin ITBIS' }).fill('4000')
  await row.getByRole('combobox', { name: 'Tasa de ITBIS' }).click()
  await page.getByRole('option', { name: '18 %', exact: true }).click()
}

const goToClientes = (page: Page) => page.getByRole('link', { name: 'Clientes', exact: true }).click()

test('an untouched invoice leaves with no question and keeps no draft', async ({ page, goto }) => {
  await goto('/facturas/nueva', { waitUntil: 'hydration' })
  await goToClientes(page)
  await expect(page).toHaveURL(/\/clientes$/)
  await goto('/facturas/nueva', { waitUntil: 'hydration' })
  await expect(draftDialog(page)).toHaveCount(0)
})

test('leaving with changes asks; "Seguir editando" stays with the data (ADR 0146)', async ({ page, goto }) => {
  await goto('/facturas/nueva', { waitUntil: 'hydration' })
  await fillInvoice(page)
  await goToClientes(page)

  await expect(leaveDialog(page)).toBeVisible()
  await leaveDialog(page).getByRole('button', { name: 'Seguir editando' }).click()
  await expect(leaveDialog(page)).toHaveCount(0)
  await expect(page).toHaveURL(/\/facturas\/nueva$/)
  await expect(firstRow(page).getByRole('textbox', { name: 'Precio sin ITBIS' })).toHaveValue('4000')
})

test('"Salir y conservar borrador", then coming back asks first and "Continuar borrador" restores it (ADRs 0148, 0150)', async ({
  page,
  goto,
}) => {
  await goto('/facturas/nueva', { waitUntil: 'hydration' })
  await fillInvoice(page)
  await goToClientes(page)
  await leaveDialog(page).getByRole('button', { name: 'Salir y conservar borrador' }).click()
  await expect(page).toHaveURL(/\/clientes$/)

  await goto('/facturas/nueva', { waitUntil: 'hydration' })
  const dialog = draftDialog(page)
  await expect(dialog).toBeVisible()
  await expect(dialog.getByText(`31 · ${FIRST.businessName}`)).toBeVisible()
  await expect(dialog.getByText('1 línea · RD$ 7,080.00')).toBeVisible()
  await dialog.getByRole('button', { name: 'Continuar borrador' }).click()

  await expect(page.getByText(FIRST.businessName)).toBeVisible()
  await expect(firstRow(page).getByRole('textbox', { name: 'Precio sin ITBIS' })).toHaveValue('4000')
  await expect(page.getByText('RD$ 7,080.00')).toBeVisible()
})

test('"Empezar una nueva" deletes the draft (ADR 0148)', async ({ page, goto }) => {
  await goto('/facturas/nueva', { waitUntil: 'hydration' })
  await fillInvoice(page)
  await page.reload({ waitUntil: 'load' })

  await draftDialog(page).getByRole('button', { name: 'Empezar una nueva' }).click()
  await expect(firstRow(page).getByRole('textbox', { name: 'Precio sin ITBIS' })).toHaveValue('')
  await page.reload({ waitUntil: 'load' })
  await expect(page.getByRole('heading', { name: 'Líneas' })).toBeVisible()
  await expect(draftDialog(page)).toHaveCount(0)
})

test('reloading asks nothing of the browser: the draft is already saved (ADR 0146)', async ({ page, goto }) => {
  const dialogs: string[] = []
  page.on('dialog', (dialog) => {
    dialogs.push(dialog.type())
    void dialog.dismiss()
  })
  await goto('/facturas/nueva', { waitUntil: 'hydration' })
  await fillInvoice(page)
  await page.reload({ waitUntil: 'load' })

  await expect(draftDialog(page)).toBeVisible()
  expect(dialogs).toEqual([])
})

test('"Descartar borrador" leaves and deletes it', async ({ page, goto }) => {
  await goto('/facturas/nueva', { waitUntil: 'hydration' })
  await fillInvoice(page)
  await goToClientes(page)
  await leaveDialog(page).getByRole('button', { name: 'Descartar borrador' }).click()
  await expect(page).toHaveURL(/\/clientes$/)

  await goto('/facturas/nueva', { waitUntil: 'hydration' })
  await expect(page.getByRole('heading', { name: 'Líneas' })).toBeVisible()
  await expect(draftDialog(page)).toHaveCount(0)
})

test('emitting deletes the draft and leaves with no question (ADR 0146)', async ({ page, goto }) => {
  await goto('/facturas/nueva', { waitUntil: 'hydration' })
  await fillInvoice(page)
  await page.getByRole('button', { name: 'Emitir factura' }).click()
  await expect(page.getByRole('status').getByText('En proceso.')).toBeVisible()

  await goto('/facturas/nueva', { waitUntil: 'hydration' })
  await expect(page.getByRole('heading', { name: 'Líneas' })).toBeVisible()
  await expect(draftDialog(page)).toHaveCount(0)
})

test('signing out deletes the draft, with no question (ADRs 0147, 0157)', async ({ page, goto }) => {
  await goto('/facturas/nueva', { waitUntil: 'hydration' })
  await fillInvoice(page)
  await page.getByRole('button', { name: 'Cerrar sesión' }).click()
  await expect(page).toHaveURL(/\/login/)
  await expect(leaveDialog(page)).toHaveCount(0)

  await page.getByRole('button', { name: 'Entrar como demo' }).click()
  await page.getByRole('button', { name: 'Entrar', exact: true }).click()
  await expect(page).not.toHaveURL(/\/login/)
  await goto('/facturas/nueva', { waitUntil: 'hydration' })
  await expect(page.getByRole('heading', { name: 'Líneas' })).toBeVisible()
  await expect(draftDialog(page)).toHaveCount(0)
})
