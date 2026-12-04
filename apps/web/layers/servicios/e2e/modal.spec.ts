/**
 * The create/edit modal of the services list (T8 of `odd/tasks/gestion-de-servicios.md`:
 * S1, S2, S5-S9). Written RED first: each test names the spec or ADR it proves.
 * The texts come from the approved design (T2, canvas v108).
 *
 * These tests use the real mock API. It keeps its services in memory while the dev server runs,
 * and every test of this file shares that server, so each test uses its own names and creates
 * the services it needs to edit through the API. No test edits a seed service or depends on how
 * many services there are.
 */
import type { APIRequestContext, Locator, Page } from '@playwright/test'
import { expect, test } from '@nuxt/test-utils/playwright'
import { signIn } from '../../../playwright/sign-in'

test.beforeEach(async ({ context, baseURL }) => {
  await signIn(context, baseURL)
})

// ---- Unique names: the whole time plus a counter, so no two tests (or two runs) share a name.
let counter = 0
function unique() {
  counter++
  return `${Date.now()}-${counter}`
}

// ---- Pieces of the page.
const dialog = (page: Page) => page.getByRole('dialog')
const nameInput = (page: Page) =>
  dialog(page).getByLabel('Nombre', { exact: true })
const typeGroup = (page: Page) =>
  dialog(page).getByRole('radiogroup', { name: 'Bien o servicio' })
const typeRadio = (page: Page, name: 'Servicio' | 'Bien') =>
  dialog(page).getByRole('radio', { name, exact: true })
const rateSelect = (page: Page) =>
  dialog(page).getByLabel('Tasa de ITBIS', { exact: true })
const priceInput = (page: Page) =>
  dialog(page).getByLabel('Precio sin ITBIS', { exact: true })
const unitSelect = (page: Page) =>
  dialog(page).getByLabel('Unidad de medida', { exact: true })
const descriptionInput = (page: Page) =>
  dialog(page).getByLabel('Descripción adicional', { exact: true })
const saveButton = (page: Page) =>
  dialog(page).getByRole('button', { name: 'Guardar' })
const toasts = (page: Page) =>
  page.getByText('Servicio guardado', { exact: true })
// Toasts live in the "Notificaciones" region, one list item each.
const notifications = (page: Page) =>
  page.getByRole('region', { name: /Notificaciones/ })
const toastFor = (page: Page, text: string) =>
  notifications(page).getByRole('listitem').filter({ hasText: text })
const toastClose = (page: Page) =>
  notifications(page).getByRole('button', { name: 'Cerrar' })
const dataRows = (page: Page) =>
  page.getByRole('row').filter({ has: page.getByRole('cell') })

/**
 * Checks that the list shows `name` and is sorted A to Z (ADR 0130). The mock keeps the services
 * of earlier tests and runs, so a new row's exact position is not fixed; its order is (review R3-003).
 */
async function expectListedInOrder(page: Page, name: string) {
  const names = page.getByTestId('servicio-name')
  await expect(names.filter({ hasText: name })).toHaveCount(1)
  const shown = await names.allInnerTexts()
  const sorted = [...shown].sort((a, b) => a.localeCompare(b, 'es'))
  expect(shown).toEqual(sorted)
}

async function openNew(page: Page) {
  await page.getByRole('button', { name: 'Nuevo servicio' }).click()
  await expect(dialog(page)).toBeVisible()
}

async function choose(page: Page, select: Locator, option: string) {
  await select.click()
  await page.getByRole('option', { name: option, exact: true }).click()
}

/** Fills the four required fields (S5). */
async function fillRequired(page: Page, name: string, price = '1500') {
  await nameInput(page).fill(name)
  await typeRadio(page, 'Servicio').check()
  await choose(page, rateSelect(page), '18 %')
  await priceInput(page).fill(price)
}

/** Creates a service through the API, so a test can edit it. */
async function createViaApi(
  request: APIRequestContext,
  data: Record<string, unknown>,
) {
  const response = await request.post('/api/servicios', { data })
  expect(response.status()).toBe(201)
  return (await response.json()) as { id: string; name: string }
}

test.describe('desktop', () => {
  test('"Nuevo servicio" opens the modal with the fields of the design (S4, S9, ADR 0125, 0132, 0133)', async ({
    page,
    goto,
  }) => {
    await goto('/servicios', { waitUntil: 'hydration' })
    await openNew(page)

    await expect(
      page.getByRole('dialog', { name: 'Nuevo servicio' }),
    ).toBeVisible()
    await expect(dialog(page).getByText('Los campos con')).toBeVisible()
    await expect(nameInput(page)).toHaveValue('')
    await expect(
      dialog(page).getByText('Como aparecerá en la factura.'),
    ).toBeVisible()
    await expect(dialog(page).getByText('0/80')).toBeVisible()
    // Bien o servicio and tasa start with no value (ADR 0132).
    await expect(typeGroup(page)).toBeVisible()
    await expect(typeRadio(page, 'Servicio')).not.toBeChecked()
    await expect(typeRadio(page, 'Bien')).not.toBeChecked()
    await expect(rateSelect(page)).toContainText('Selecciona una tasa')
    // The price: RD$ in front, written without ITBIS (ADR 0133).
    await expect(priceInput(page)).toHaveAttribute('placeholder', '0.00')
    await expect(priceInput(page)).toHaveAttribute('inputmode', 'decimal')
    await expect(dialog(page).getByText('RD$')).toBeVisible()
    await expect(
      dialog(page).getByText('El ITBIS se suma al facturar.'),
    ).toBeVisible()
    await expect(unitSelect(page)).toContainText('Selecciona una unidad')
    await expect(descriptionInput(page)).toHaveValue('')
    await expect(
      dialog(page).getByText('Opcional. Detalle extra que acompaña al nombre.'),
    ).toBeVisible()
    await expect(dialog(page).getByText('0/1000')).toBeVisible()
    await expect(
      dialog(page).getByRole('button', { name: 'Cancelar' }),
    ).toBeVisible()
    await expect(saveButton(page)).toBeVisible()
  })

  test('puts the focus inside the modal, and Escape closes it (S9)', async ({
    page,
    goto,
  }) => {
    await goto('/servicios', { waitUntil: 'hydration' })
    await openNew(page)
    await expect(dialog(page).locator(':focus')).toHaveCount(1)

    await page.keyboard.press('Escape')
    await expect(dialog(page)).toBeHidden()
  })

  test('"Cancelar" and the close button leave without saving', async ({
    page,
    goto,
  }) => {
    await goto('/servicios', { waitUntil: 'hydration' })

    await openNew(page)
    await nameInput(page).fill('No se guarda')
    await dialog(page).getByRole('button', { name: 'Cancelar' }).click()
    await expect(dialog(page)).toBeHidden()
    await expect(page.getByText('No se guarda')).toHaveCount(0)

    await openNew(page)
    await dialog(page).getByRole('button', { name: 'Cerrar' }).click()
    await expect(dialog(page)).toBeHidden()
  })

  test('opening it again gives an empty form, not the data of the last time', async ({
    page,
    goto,
  }) => {
    await goto('/servicios', { waitUntil: 'hydration' })
    await openNew(page)
    await fillRequired(page, 'Algo escrito')
    await page.keyboard.press('Escape')

    await openNew(page)
    await expect(nameInput(page)).toHaveValue('')
    await expect(typeRadio(page, 'Servicio')).not.toBeChecked()
    await expect(rateSelect(page)).toContainText('Selecciona una tasa')
    await expect(priceInput(page)).toHaveValue('')
  })

  test('the counters follow what the user types (S4)', async ({
    page,
    goto,
  }) => {
    await goto('/servicios', { waitUntil: 'hydration' })
    await openNew(page)

    await nameInput(page).fill('Consultoría')
    await descriptionInput(page).fill('Una hora')

    await expect(dialog(page).getByText('11/80')).toBeVisible()
    await expect(dialog(page).getByText('8/1000')).toBeVisible()
  })

  test('shows an error under each required field that is empty, and does not close (S5, ADR 0132)', async ({
    page,
    goto,
  }) => {
    await goto('/servicios', { waitUntil: 'hydration' })
    await openNew(page)

    await saveButton(page).click()

    await expect(
      dialog(page).getByText('Escribe el nombre del servicio.'),
    ).toBeVisible()
    await expect(
      dialog(page).getByText('Elige si es un bien o un servicio.'),
    ).toBeVisible()
    await expect(
      dialog(page).getByText('Elige la tasa de ITBIS.'),
    ).toBeVisible()
    await expect(dialog(page).getByText('Escribe el precio.')).toBeVisible()
    await expect(dialog(page)).toBeVisible()
  })

  test('rejects a price with a third decimal, as in the design (S6, ADR 0129)', async ({
    page,
    goto,
  }) => {
    await goto('/servicios', { waitUntil: 'hydration' })
    await openNew(page)
    await fillRequired(page, `Precio raro ${unique()}`, '1,500.255')

    await saveButton(page).click()

    await expect(
      dialog(page).getByText('Usa como máximo 2 decimales.'),
    ).toBeVisible()
    await expect(dialog(page)).toBeVisible()
  })

  test('the tasa offers the four DGII rates, without "No facturable" (S2, S7, ADR 0123)', async ({
    page,
    goto,
  }) => {
    await goto('/servicios', { waitUntil: 'hydration' })
    await openNew(page)

    await rateSelect(page).click()

    const options = page.getByRole('option')
    await expect(options).toHaveText(['18 %', '16 %', '0 %', 'Exento'])
  })

  test('the unidad de medida is searched by name or abbreviation and can be cleared (S8, ADR 0124)', async ({
    page,
    goto,
  }) => {
    await goto('/servicios', { waitUntil: 'hydration' })
    await openNew(page)

    await unitSelect(page).click()
    await page.getByPlaceholder('Buscar unidad').fill('Ho')
    await expect(page.getByRole('option', { name: /^Hora/ })).toContainText(
      'HOR',
    )
    await expect(
      page.getByRole('option', { name: /^Kilovatio Hora/ }),
    ).toBeVisible()
    await page.getByPlaceholder('Buscar unidad').fill('kwh')
    await expect(page.getByRole('option')).toHaveCount(1)
    await page.getByPlaceholder('Buscar unidad').fill('Hor')
    await page.getByRole('option', { name: /^Hora/ }).click()
    await expect(unitSelect(page)).toContainText('Hora')

    await dialog(page)
      .getByRole('button', { name: 'Quitar unidad de medida' })
      .click()
    await expect(unitSelect(page)).toContainText('Selecciona una unidad')
  })

  test('creates a service with only the four required fields: the modal closes, the list shows it and a toast says "Servicio guardado" (S1, S2, S5, S6)', async ({
    page,
    goto,
  }) => {
    const name = `Servicio mínimo ${unique()}`
    await goto('/servicios', { waitUntil: 'hydration' })
    await openNew(page)

    await fillRequired(page, name, '2,500')
    await saveButton(page).click()

    await expect(dialog(page)).toBeHidden()
    const row = dataRows(page).filter({ hasText: name })
    await expect(row).toContainText('Servicio')
    await expect(row).toContainText('RD$2,500.00')
    await expect(row).toContainText('18 %')
    await expect(toasts(page)).toBeVisible()
    await expect(toastFor(page, name)).toBeVisible()
  })

  test('creates a bien with every field and shows it in the list (S1, S2, S4, S8)', async ({
    page,
    goto,
  }) => {
    const name = `Bien completo ${unique()}`
    await goto('/servicios', { waitUntil: 'hydration' })
    await openNew(page)

    await nameInput(page).fill(name)
    await typeRadio(page, 'Bien').check()
    await choose(page, rateSelect(page), 'Exento')
    await priceInput(page).fill('1234.5')
    await unitSelect(page).click()
    await page.getByPlaceholder('Buscar unidad').fill('Caja')
    await page.getByRole('option', { name: /^Caja\/Cajón/ }).click()
    await descriptionInput(page).fill('Caja de 12 unidades')
    await saveButton(page).click()

    await expect(dialog(page)).toBeHidden()
    const row = dataRows(page).filter({ hasText: name })
    await expect(row).toContainText('Bien')
    await expect(row).toContainText('RD$1,234.50')
    await expect(row).toContainText('Exento')
    await expect(row).toContainText('Caja de 12 unidades')
  })

  test('a new service lands in its A to Z place without asking the API for the list again (ADR 0117, 0130)', async ({
    page,
    goto,
  }) => {
    let listCalls = 0
    await page.route('**/api/servicios', (route) => {
      if (route.request().method() === 'GET') listCalls++
      return route.fallback()
    })
    const name = `Aaa primero ${unique()}`
    await goto('/servicios', { waitUntil: 'hydration' })
    await expect(dataRows(page).first()).toBeVisible()
    await openNew(page)
    await fillRequired(page, name)
    await saveButton(page).click()
    await expect(dialog(page)).toBeHidden()

    await expectListedInOrder(page, name)
    expect(listCalls).toBe(1)
  })

  test('the toast does not close by itself, and the user can close it (ADR 0109, WCAG 2.2.1)', async ({
    page,
    goto,
  }) => {
    await goto('/servicios', { waitUntil: 'hydration' })
    await openNew(page)
    await fillRequired(page, `Servicio toast ${unique()}`)
    await saveButton(page).click()
    await expect(toasts(page)).toBeVisible()

    // Nuxt UI closes a toast after 5 seconds unless it is told not to.
    await page.waitForTimeout(6500)
    await expect(toasts(page)).toBeVisible()

    await toastClose(page).click()
    await expect(toasts(page)).toHaveCount(0)
  })

  test('puts the messages of a 400 answer under their fields and keeps the modal open', async ({
    page,
    goto,
  }) => {
    await page.route('**/api/servicios', (route) =>
      route.request().method() === 'POST'
        ? route.fulfill({
            status: 400,
            json: { name: ['El nombre no puede pasar de 80 caracteres.'] },
          })
        : route.fallback(),
    )
    await goto('/servicios', { waitUntil: 'hydration' })
    await openNew(page)
    await fillRequired(page, 'Rechazado por el servidor')

    await saveButton(page).click()

    await expect(
      dialog(page).getByText('El nombre no puede pasar de 80 caracteres.'),
    ).toBeVisible()
    await expect(dialog(page)).toBeVisible()
  })

  test('a 400 that names no field of the form still tells the user, in the alert (review R3-002)', async ({
    page,
    goto,
  }) => {
    await page.route('**/api/servicios', (route) =>
      route.request().method() === 'POST'
        ? route.fulfill({ status: 400, json: { codigo: ['Desconocido.'] } })
        : route.fallback(),
    )
    await goto('/servicios', { waitUntil: 'hydration' })
    await openNew(page)
    await fillRequired(page, 'Sin campo conocido')

    await saveButton(page).click()

    await expect(dialog(page).getByRole('alert')).toContainText(
      'Revisa los datos del formulario.',
    )
    await expect(dialog(page)).toBeVisible()
  })

  test('while a save is running the modal cannot be closed, so its answer never lands in another form (review R3-001)', async ({
    page,
    goto,
  }) => {
    let release: () => void = () => {}
    const released = new Promise<void>((resolve) => (release = resolve))
    await page.route('**/api/servicios', async (route) => {
      if (route.request().method() !== 'POST') return route.fallback()
      await released
      return route.fallback()
    })
    const name = `Guardado lento ${unique()}`
    await goto('/servicios', { waitUntil: 'hydration' })
    await openNew(page)
    await fillRequired(page, name)

    await saveButton(page).click()
    await expect(
      dialog(page).getByRole('button', { name: 'Cancelar' }),
    ).toBeDisabled()
    await expect(
      dialog(page).getByRole('button', { name: 'Cerrar' }),
    ).toBeDisabled()
    await page.keyboard.press('Escape')
    await expect(dialog(page)).toBeVisible()

    release()
    await expect(dialog(page)).toBeHidden()
    await expect(toastFor(page, name)).toBeVisible()
  })

  test('shows an alert and keeps what the user typed when the server fails (S14)', async ({
    page,
    goto,
  }) => {
    await page.route('**/api/servicios', (route) =>
      route.request().method() === 'POST'
        ? route.fulfill({ status: 500, json: { message: 'boom' } })
        : route.fallback(),
    )
    await goto('/servicios', { waitUntil: 'hydration' })
    await openNew(page)
    await fillRequired(page, 'Se conserva')

    await saveButton(page).click()

    await expect(dialog(page).getByRole('alert')).toContainText(
      'No pudimos guardar el servicio. Inténtalo de nuevo.',
    )
    await expect(nameInput(page)).toHaveValue('Se conserva')
    await expect(priceInput(page)).toHaveValue('1500')
    await expect(dialog(page)).toBeVisible()
    await expect(saveButton(page)).toBeEnabled()
  })

  test('"Nuevo servicio" in the empty list opens the same modal (S9)', async ({
    page,
    goto,
  }) => {
    await page.route('**/api/servicios', (route) =>
      route.request().method() === 'GET'
        ? route.fulfill({ json: [] })
        : route.fallback(),
    )
    await goto('/servicios', { waitUntil: 'hydration' })

    await page.getByRole('button', { name: 'Nuevo servicio' }).click()

    await expect(
      page.getByRole('dialog', { name: 'Nuevo servicio' }),
    ).toBeVisible()
  })

  test.describe('editing', () => {
    test('"Editar" opens the modal with the data of the service, the price as the design writes it (S1, S9)', async ({
      page,
      goto,
      request,
    }) => {
      const name = `Consultoría edición ${unique()}`
      await createViaApi(request, {
        name,
        itemType: 'servicio',
        unitPrice: 2500,
        itbisRate: 2,
        unitOfMeasure: 19,
        description: 'Por hora',
      })
      await goto('/servicios', { waitUntil: 'hydration' })

      await page.getByRole('button', { name: `Editar ${name}` }).click()

      await expect(
        page.getByRole('dialog', { name: 'Editar servicio' }),
      ).toBeVisible()
      await expect(nameInput(page)).toHaveValue(name)
      await expect(typeRadio(page, 'Servicio')).toBeChecked()
      await expect(rateSelect(page)).toContainText('16 %')
      await expect(priceInput(page)).toHaveValue('2,500.00')
      await expect(unitSelect(page)).toContainText('Hora')
      await expect(descriptionInput(page)).toHaveValue('Por hora')
    })

    test('saves the changes: the row changes and moves to its new A to Z place, and the toast names the new name (S1, ADR 0117)', async ({
      page,
      goto,
      request,
    }) => {
      const tag = unique()
      const oldName = `Servicio cambio ${tag}`
      const newName = `Zzz cambiado ${tag}`
      await createViaApi(request, {
        name: oldName,
        itemType: 'servicio',
        unitPrice: 100,
        itbisRate: 1,
      })
      await goto('/servicios', { waitUntil: 'hydration' })

      await page.getByRole('button', { name: `Editar ${oldName}` }).click()
      await nameInput(page).fill(newName)
      await choose(page, rateSelect(page), '0 %')
      await priceInput(page).fill('150.75')
      await saveButton(page).click()

      await expect(dialog(page)).toBeHidden()
      await expect(page.getByText(oldName)).toHaveCount(0)
      await expectListedInOrder(page, newName)
      const row = dataRows(page).filter({ hasText: newName })
      await expect(row).toContainText('RD$150.75')
      await expect(row).toContainText('0 %')
      await expect(toastFor(page, newName)).toBeVisible()
    })
  })
})

test.describe('mobile', () => {
  test.use({ viewport: { width: 390, height: 844 } })

  test('the modal almost fills the screen, leaving a strip of the list on top, with "Cancelar" and "Guardar" in view (ADR 0110)', async ({
    page,
    goto,
  }) => {
    await goto('/servicios', { waitUntil: 'hydration' })
    await page.getByRole('button', { name: 'Nuevo', exact: true }).click()
    await expect(dialog(page)).toBeVisible()

    // Measure after the opening animation, which scales the dialog for a moment.
    await dialog(page).evaluate((el) =>
      Promise.all(el.getAnimations().map((animation) => animation.finished)),
    )
    const box = await dialog(page).boundingBox()
    expect(box).not.toBeNull()
    expect(box!.x).toBeLessThanOrEqual(1)
    expect(box!.width).toBeGreaterThanOrEqual(388)
    expect(box!.y).toBeGreaterThanOrEqual(30)
    expect(box!.y).toBeLessThanOrEqual(70)
    expect(box!.y + box!.height).toBeGreaterThanOrEqual(840)

    for (const name of ['Cancelar', 'Guardar']) {
      await expect(dialog(page).getByRole('button', { name })).toBeInViewport()
    }
  })

  test('a service can be created on a phone (S1)', async ({ page, goto }) => {
    const name = `Servicio móvil ${unique()}`
    await goto('/servicios', { waitUntil: 'hydration' })
    await page.getByRole('button', { name: 'Nuevo', exact: true }).click()

    await fillRequired(page, name)
    await descriptionInput(page).scrollIntoViewIfNeeded()
    await expect(saveButton(page)).toBeInViewport()
    await saveButton(page).click()

    await expect(dialog(page)).toBeHidden()
    await expect(
      page.getByRole('button', { name: `Editar ${name}` }),
    ).toBeVisible()
  })

  test('tapping a card opens the modal to edit that service (ADR 0135)', async ({
    page,
    goto,
    request,
  }) => {
    const name = `Tarjeta ${unique()}`
    await createViaApi(request, {
      name,
      itemType: 'bien',
      unitPrice: 50,
      itbisRate: 4,
    })
    await goto('/servicios', { waitUntil: 'hydration' })

    await page.getByRole('button', { name: `Editar ${name}` }).click()

    await expect(
      page.getByRole('dialog', { name: 'Editar servicio' }),
    ).toBeVisible()
    await expect(nameInput(page)).toHaveValue(name)
    await expect(typeRadio(page, 'Bien')).toBeChecked()
  })
})
