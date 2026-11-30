/**
 * The create/edit modal of the clients list (T8 of `odd/tasks/gestion-de-clientes.md`:
 * S1, S2, S5, S6, S8, S10, S11). Written RED first: each test names the spec or ADR it proves.
 * The texts come from the approved design (T2).
 *
 * These tests use the real mock API. It keeps its clients in memory while the dev server runs,
 * and every test of this file shares that server, so each test uses its own document numbers
 * and names, and creates the clients it needs to edit through the API. No test edits a seed
 * client or depends on how many clients there are.
 */
import type { APIRequestContext, Locator, Page } from '@playwright/test'
import { expect, test } from '@nuxt/test-utils/playwright'
import { signIn } from '../../../playwright/sign-in'

test.beforeEach(async ({ context, baseURL }) => {
  await signIn(context, baseURL)
})

// ---- Unique data: a counter and the time, so no two tests (or two runs) share a document.
let counter = 0
function unique() {
  counter++
  return `${Date.now().toString().slice(-6)}${counter}`
    .padStart(8, '0')
    .slice(-8)
}
/** A new RNC (9 digits). The seed RNCs start with 10 or 13, these start with 9. */
const newRnc = () => `9${unique()}`
/** A new cédula (11 digits), in the shape of the mask: 3-7-1. */
const newCedula = () => `9${unique()}00`.slice(0, 11)
const formatRnc = (d: string) =>
  `${d[0]}-${d.slice(1, 3)}-${d.slice(3, 8)}-${d[8]}`
const formatCedula = (d: string) =>
  `${d.slice(0, 3)}-${d.slice(3, 10)}-${d[10]}`

// ---- Pieces of the page.
const dialog = (page: Page) => page.getByRole('dialog')
const typeSelect = (page: Page) =>
  dialog(page).getByLabel('Tipo de documento', { exact: true })
const numberInput = (page: Page, label: 'RNC' | 'Cédula' = 'RNC') =>
  dialog(page).getByLabel(label, { exact: true })
const nameInput = (page: Page) => dialog(page).getByLabel('Razón social')
const emailInput = (page: Page) => dialog(page).getByLabel('Correo')
const addressInput = (page: Page) => dialog(page).getByLabel('Dirección')
const provinceSelect = (page: Page) =>
  dialog(page).getByLabel('Provincia', { exact: true })
const municipalitySelect = (page: Page) =>
  dialog(page).getByLabel('Municipio', { exact: true })
const saveButton = (page: Page) =>
  dialog(page).getByRole('button', { name: 'Guardar' })
const toasts = (page: Page) =>
  page.getByText('Cliente guardado', { exact: true })
// Toasts live in the "Notificaciones" region, one list item each. The close button name comes
// from Nuxt UI's Spanish locale.
const notifications = (page: Page) =>
  page.getByRole('region', { name: /Notificaciones/ })
const toastFor = (page: Page, text: string) =>
  notifications(page).getByRole('listitem').filter({ hasText: text })
const toastClose = (page: Page) =>
  notifications(page).getByRole('button', { name: 'Cerrar' })

async function openNew(page: Page) {
  await page.getByRole('button', { name: 'Nuevo cliente' }).click()
  await expect(dialog(page)).toBeVisible()
}

async function choose(page: Page, select: Locator, option: string) {
  await select.click()
  await page.getByRole('option', { name: option, exact: true }).click()
}

/** Creates a client through the API, so a test can edit it. */
async function createViaApi(
  request: APIRequestContext,
  data: Record<string, string>,
) {
  const response = await request.post('/api/clientes', { data })
  expect(response.status()).toBe(201)
  return (await response.json()) as { id: string; businessName: string }
}

test.describe('desktop', () => {
  test('"Nuevo cliente" opens the modal with the fields of the design (S8, ADR 0090)', async ({
    page,
    goto,
  }) => {
    await goto('/clientes', { waitUntil: 'hydration' })
    await openNew(page)

    await expect(
      page.getByRole('dialog', { name: 'Nuevo cliente' }),
    ).toBeVisible()
    await expect(dialog(page).getByText('Los campos con')).toBeVisible()
    await expect(typeSelect(page)).toContainText('RNC')
    await expect(numberInput(page)).toBeVisible()
    await expect(numberInput(page)).toHaveAttribute(
      'placeholder',
      '1-01-12345-6',
    )
    await expect(
      dialog(page).getByText(
        'Escribe solo los números; los guiones se agregan solos.',
      ),
    ).toBeVisible()
    await expect(nameInput(page)).toBeVisible()
    await expect(emailInput(page)).toBeVisible()
    await expect(addressInput(page)).toBeVisible()
    await expect(provinceSelect(page)).toContainText('Selecciona una provincia')
    await expect(municipalitySelect(page)).toContainText(
      'Elige primero la provincia',
    )
    await expect(
      dialog(page).getByRole('button', { name: 'Cancelar' }),
    ).toBeVisible()
    await expect(saveButton(page)).toBeVisible()
  })

  test('puts the focus inside the modal, and Escape closes it (ADR 0090)', async ({
    page,
    goto,
  }) => {
    await goto('/clientes', { waitUntil: 'hydration' })
    await openNew(page)
    await expect(dialog(page).locator(':focus')).toHaveCount(1)

    await page.keyboard.press('Escape')
    await expect(dialog(page)).toBeHidden()
  })

  test('"Cancelar" and the close button leave without saving', async ({
    page,
    goto,
  }) => {
    await goto('/clientes', { waitUntil: 'hydration' })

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
    await goto('/clientes', { waitUntil: 'hydration' })
    await openNew(page)
    await numberInput(page).pressSequentially('1011')
    await nameInput(page).fill('Algo escrito')
    await page.keyboard.press('Escape')

    await openNew(page)
    await expect(numberInput(page)).toHaveValue('')
    await expect(nameInput(page)).toHaveValue('')
  })

  test('keeps the search of the list while the modal is open (ADR 0090)', async ({
    page,
    goto,
  }) => {
    await goto('/clientes', { waitUntil: 'hydration' })
    await page
      .getByRole('searchbox', { name: 'Buscar clientes' })
      .fill('progreso')

    await openNew(page)
    await dialog(page).getByRole('button', { name: 'Cancelar' }).click()

    await expect(
      page.getByRole('searchbox', { name: 'Buscar clientes' }),
    ).toHaveValue('progreso')
    await expect(
      page.getByRole('table').getByText('Ferretería El Progreso SRL'),
    ).toBeVisible()
  })

  test('the document field has a mask: the user types digits and the dashes appear (S11, ADR 0094)', async ({
    page,
    goto,
  }) => {
    await goto('/clientes', { waitUntil: 'hydration' })
    await openNew(page)

    await numberInput(page).pressSequentially('1')
    await expect(numberInput(page)).toHaveValue('1-')
    await numberInput(page).pressSequentially('01')
    await expect(numberInput(page)).toHaveValue('1-01-')
    await numberInput(page).pressSequentially('123456')
    await expect(numberInput(page)).toHaveValue('1-01-12345-6')
  })

  test('the mask ignores letters and cuts extra digits (S11)', async ({
    page,
    goto,
  }) => {
    await goto('/clientes', { waitUntil: 'hydration' })
    await openNew(page)

    await numberInput(page).pressSequentially('a1b0c11234')
    await expect(numberInput(page)).toHaveValue('1-01-1234')

    await numberInput(page).fill('')
    await numberInput(page).pressSequentially('1011234567890')
    await expect(numberInput(page)).toHaveValue('1-01-12345-6')
  })

  test('the mask accepts a pasted document with dashes (S11)', async ({
    page,
    goto,
  }) => {
    await goto('/clientes', { waitUntil: 'hydration' })
    await openNew(page)

    await numberInput(page).fill('130-45-6789')
    await expect(numberInput(page)).toHaveValue('1-30-45678-9')
  })

  test('Backspace erases one digit at a time, also over a dash (S11)', async ({
    page,
    goto,
  }) => {
    await goto('/clientes', { waitUntil: 'hydration' })
    await openNew(page)

    await numberInput(page).pressSequentially('101')
    await expect(numberInput(page)).toHaveValue('1-01-')
    await page.keyboard.press('Backspace')
    await expect(numberInput(page)).toHaveValue('1-0')
    await page.keyboard.press('Backspace')
    await expect(numberInput(page)).toHaveValue('1-')
    await page.keyboard.press('Backspace')
    await expect(numberInput(page)).toHaveValue('')
  })

  test('a cédula has its own label, example and mask (S11, ADR 0095)', async ({
    page,
    goto,
  }) => {
    await goto('/clientes', { waitUntil: 'hydration' })
    await openNew(page)

    await choose(page, typeSelect(page), 'Cédula')

    await expect(numberInput(page, 'Cédula')).toHaveAttribute(
      'placeholder',
      '001-1234567-8',
    )
    await numberInput(page, 'Cédula').pressSequentially('00112345678')
    await expect(numberInput(page, 'Cédula')).toHaveValue('001-1234567-8')
  })

  test('changing the document type empties the number (ADR 0104)', async ({
    page,
    goto,
  }) => {
    await goto('/clientes', { waitUntil: 'hydration' })
    await openNew(page)
    await numberInput(page).pressSequentially('101123456')
    await expect(numberInput(page)).toHaveValue('1-01-12345-6')

    await choose(page, typeSelect(page), 'Cédula')

    await expect(numberInput(page, 'Cédula')).toHaveValue('')
  })

  test('the municipio list follows the provincia: it is off until a provincia is chosen, shows only its municipios, and empties when the provincia changes (S6, ADR 0087)', async ({
    page,
    goto,
  }) => {
    await goto('/clientes', { waitUntil: 'hydration' })
    await openNew(page)
    await expect(municipalitySelect(page)).toBeDisabled()

    await choose(page, provinceSelect(page), 'Santo Domingo')
    await expect(municipalitySelect(page)).toBeEnabled()
    await expect(municipalitySelect(page)).toContainText(
      'Selecciona un municipio',
    )

    await municipalitySelect(page).click()
    await expect(page.getByRole('option')).toHaveCount(7)
    await expect(page.getByRole('option', { name: 'Boca Chica' })).toBeVisible()
    await expect(page.getByRole('option', { name: 'Moca' })).toHaveCount(0)
    await page.getByRole('option', { name: 'Boca Chica' }).click()
    await expect(municipalitySelect(page)).toContainText('Boca Chica')

    await choose(page, provinceSelect(page), 'Santiago')
    await expect(municipalitySelect(page)).not.toContainText('Boca Chica')
    await expect(municipalitySelect(page)).toContainText(
      'Selecciona un municipio',
    )
  })

  test('shows an error under each required field that is empty, and does not close (S5, S2)', async ({
    page,
    goto,
  }) => {
    await goto('/clientes', { waitUntil: 'hydration' })
    await openNew(page)

    await saveButton(page).click()

    await expect(dialog(page).getByText('Escribe el RNC')).toBeVisible()
    await expect(
      dialog(page).getByText('Escribe la razón social'),
    ).toBeVisible()
    await expect(dialog(page)).toBeVisible()
  })

  test('says how many digits the document needs, and checks the email (S2, ADR 0093)', async ({
    page,
    goto,
  }) => {
    await goto('/clientes', { waitUntil: 'hydration' })
    await openNew(page)

    await numberInput(page).pressSequentially('123')
    await nameInput(page).fill('Taller Prueba')
    await emailInput(page).fill('correo')
    await saveButton(page).click()

    await expect(
      dialog(page).getByText('El RNC debe tener 9 dígitos'),
    ).toBeVisible()
    await expect(
      dialog(page).getByText('Escribe un correo válido'),
    ).toBeVisible()
    await expect(dialog(page)).toBeVisible()
  })

  test('creates a client with only the three required fields: the modal closes, the list shows it and a toast says "Cliente guardado" (S5, S8, ADR 0100, 0109)', async ({
    page,
    goto,
  }) => {
    const tag = unique()
    const name = `Cliente mínimo ${tag}`
    await goto('/clientes', { waitUntil: 'hydration' })
    await openNew(page)

    await numberInput(page).pressSequentially(newRnc())
    await nameInput(page).fill(name)
    await saveButton(page).click()

    await expect(dialog(page)).toBeHidden()
    const row = page.getByRole('row').filter({ hasText: name })
    await expect(row).toBeVisible()
    await expect(row.getByText('—')).toHaveCount(2) // no email and no provincia
    await expect(toasts(page)).toBeVisible()
    await expect(toastFor(page, name)).toBeVisible()
  })

  test('creates a client with every field and shows it in the list with its provincia (S1, S6)', async ({
    page,
    goto,
  }) => {
    const rnc = newRnc()
    const name = `Cliente completo ${unique()}`
    await goto('/clientes', { waitUntil: 'hydration' })
    await openNew(page)

    await numberInput(page).pressSequentially(rnc)
    await nameInput(page).fill(name)
    await emailInput(page).fill('compras@completo.ejemplo')
    await addressInput(page).fill('Av. Constitución 45')
    await choose(page, provinceSelect(page), 'Santo Domingo')
    await choose(page, municipalitySelect(page), 'Santo Domingo Este')
    await saveButton(page).click()

    await expect(dialog(page)).toBeHidden()
    const row = page.getByRole('row').filter({ hasText: name })
    await expect(row).toContainText(formatRnc(rnc))
    await expect(row).toContainText('compras@completo.ejemplo')
    await expect(row).toContainText('Santo Domingo')
  })

  test('a new client lands in its A to Z place without asking the API for the list again (ADR 0117)', async ({
    page,
    goto,
  }) => {
    let listCalls = 0
    await page.route('**/api/clientes', (route) => {
      if (route.request().method() === 'GET') listCalls++
      return route.fallback()
    })
    const name = `Aaa primero ${unique()}`
    await goto('/clientes', { waitUntil: 'hydration' })
    await expect(page.getByRole('row').nth(1)).toBeVisible()
    await openNew(page)
    await numberInput(page).pressSequentially(newRnc())
    await nameInput(page).fill(name)
    await saveButton(page).click()
    await expect(dialog(page)).toBeHidden()

    await expect(
      page
        .getByRole('row')
        .filter({ has: page.getByRole('cell') })
        .first(),
    ).toContainText(name)
    expect(listCalls).toBe(1)
  })

  test('the toast does not close by itself, and the user can close it (ADR 0109, WCAG 2.2.1)', async ({
    page,
    goto,
  }) => {
    await goto('/clientes', { waitUntil: 'hydration' })
    await openNew(page)
    await numberInput(page).pressSequentially(newRnc())
    await nameInput(page).fill(`Cliente toast ${unique()}`)
    await saveButton(page).click()
    await expect(toasts(page)).toBeVisible()

    // Nuxt UI closes a toast after 5 seconds unless it is told not to.
    await page.waitForTimeout(6500)
    await expect(toasts(page)).toBeVisible()

    const close = toastClose(page)
    await close.focus()
    await page.keyboard.press('Enter')
    await expect(toasts(page)).toHaveCount(0)
  })

  test('saving several clients in a row stacks one toast for each, each with its client (ADR 0109)', async ({
    page,
    goto,
  }) => {
    await goto('/clientes', { waitUntil: 'hydration' })
    const names = [`Cliente apilado ${unique()}`, `Cliente apilado ${unique()}`]
    for (const name of names) {
      await openNew(page)
      await numberInput(page).pressSequentially(newRnc())
      await nameInput(page).fill(name)
      await saveButton(page).click()
      await expect(dialog(page)).toBeHidden()
    }

    await expect(toasts(page)).toHaveCount(2)
    for (const name of names) {
      await expect(toastFor(page, name)).toBeVisible()
    }

    // Closing one leaves the other.
    await toastClose(page).first().click()
    await expect(toasts(page)).toHaveCount(1)
  })

  test('rejects a document that already exists, with the error on the document field, and keeps the modal open (S10, ADR 0092)', async ({
    page,
    goto,
  }) => {
    await goto('/clientes', { waitUntil: 'hydration' })
    await openNew(page)

    // 101123456 is a seed RNC (Ferretería El Progreso SRL); no test edits its document.
    await numberInput(page).pressSequentially('101123456')
    await nameInput(page).fill(`Duplicado ${unique()}`)
    await saveButton(page).click()

    await expect(
      dialog(page).getByText('Ya existe un cliente con este RNC.'),
    ).toBeVisible()
    await expect(numberInput(page)).toHaveAttribute('aria-invalid', 'true')
    await expect(dialog(page)).toBeVisible()
    await expect(toasts(page)).toHaveCount(0)
  })

  test('names the cédula when the repeated document is a cédula (S10)', async ({
    page,
    goto,
    request,
  }) => {
    const cedula = newCedula()
    await createViaApi(request, {
      documentType: 'cedula',
      documentNumber: cedula,
      businessName: `Persona ${unique()}`,
    })
    await goto('/clientes', { waitUntil: 'hydration' })
    await openNew(page)

    await choose(page, typeSelect(page), 'Cédula')
    await numberInput(page, 'Cédula').pressSequentially(cedula)
    await nameInput(page).fill(`Otra persona ${unique()}`)
    await saveButton(page).click()

    await expect(
      dialog(page).getByText('Ya existe un cliente con esta cédula.'),
    ).toBeVisible()
  })

  test('shows an alert and keeps what the user typed when the server fails (S3)', async ({
    page,
    goto,
  }) => {
    await page.route('**/api/clientes', (route) =>
      route.request().method() === 'POST'
        ? route.fulfill({ status: 500, json: { message: 'boom' } })
        : route.fallback(),
    )
    await goto('/clientes', { waitUntil: 'hydration' })
    await openNew(page)
    await numberInput(page).pressSequentially(newRnc())
    await nameInput(page).fill('Se conserva')

    await saveButton(page).click()

    await expect(dialog(page).getByRole('alert')).toContainText(
      'No pudimos guardar el cliente. Inténtalo de nuevo.',
    )
    await expect(nameInput(page)).toHaveValue('Se conserva')
    await expect(dialog(page)).toBeVisible()
    await expect(saveButton(page)).toBeEnabled()
  })

  test('"Nuevo cliente" in the empty list opens the same modal (ADR 0107)', async ({
    page,
    goto,
  }) => {
    await page.route('**/api/clientes', (route) =>
      route.request().method() === 'GET'
        ? route.fulfill({ json: [] })
        : route.fallback(),
    )
    await goto('/clientes', { waitUntil: 'hydration' })

    await page.getByRole('button', { name: 'Nuevo cliente' }).click()

    await expect(
      page.getByRole('dialog', { name: 'Nuevo cliente' }),
    ).toBeVisible()
  })

  test.describe('editing', () => {
    test('"Editar" opens the modal with the data of the client, the document with its dashes (S8, S11)', async ({
      page,
      goto,
      request,
    }) => {
      const cedula = newCedula()
      const name = `María Edición ${unique()}`
      await createViaApi(request, {
        documentType: 'cedula',
        documentNumber: cedula,
        businessName: name,
        email: 'maria@edicion.ejemplo',
        address: 'Calle 4 #12',
        province: '320000',
        municipality: '320100',
      })
      await goto('/clientes', { waitUntil: 'hydration' })

      await page.getByRole('button', { name: `Editar ${name}` }).click()

      await expect(
        page.getByRole('dialog', { name: 'Editar cliente' }),
      ).toBeVisible()
      await expect(typeSelect(page)).toContainText('Cédula')
      await expect(numberInput(page, 'Cédula')).toHaveValue(
        formatCedula(cedula),
      )
      await expect(nameInput(page)).toHaveValue(name)
      await expect(emailInput(page)).toHaveValue('maria@edicion.ejemplo')
      await expect(addressInput(page)).toHaveValue('Calle 4 #12')
      await expect(provinceSelect(page)).toContainText('Santo Domingo')
      await expect(municipalitySelect(page)).toContainText('Santo Domingo Este')
    })

    test('saves the changes: the row changes and moves to its new A to Z place, and the toast names the new razón social (S8, ADR 0117)', async ({
      page,
      goto,
      request,
    }) => {
      const tag = unique()
      const oldName = `Cliente cambio ${tag}`
      const newName = `Zzz cambiado ${tag}`
      await createViaApi(request, {
        documentType: 'rnc',
        documentNumber: newRnc(),
        businessName: oldName,
      })
      await goto('/clientes', { waitUntil: 'hydration' })

      await page.getByRole('button', { name: `Editar ${oldName}` }).click()
      await nameInput(page).fill(newName)
      await saveButton(page).click()

      await expect(dialog(page)).toBeHidden()
      await expect(page.getByText(oldName)).toHaveCount(0)
      const dataRows = page
        .getByRole('row')
        .filter({ has: page.getByRole('cell') })
      await expect(dataRows.last()).toContainText(newName)
      await expect(toastFor(page, newName)).toBeVisible()
    })

    test('keeping its own document is not a duplicate (S10, ADR 0092)', async ({
      page,
      goto,
      request,
    }) => {
      const name = `Mismo documento ${unique()}`
      await createViaApi(request, {
        documentType: 'rnc',
        documentNumber: newRnc(),
        businessName: name,
      })
      await goto('/clientes', { waitUntil: 'hydration' })

      await page.getByRole('button', { name: `Editar ${name}` }).click()
      await emailInput(page).fill('nuevo@correo.ejemplo')
      await saveButton(page).click()

      await expect(dialog(page)).toBeHidden()
      await expect(toasts(page)).toBeVisible()
    })

    test('taking another client’s document is rejected, and nothing changes (S10)', async ({
      page,
      goto,
      request,
    }) => {
      const name = `Quiere otro documento ${unique()}`
      await createViaApi(request, {
        documentType: 'rnc',
        documentNumber: newRnc(),
        businessName: name,
      })
      await goto('/clientes', { waitUntil: 'hydration' })

      await page.getByRole('button', { name: `Editar ${name}` }).click()
      await numberInput(page).fill('')
      await numberInput(page).pressSequentially('101123456') // a seed RNC
      await saveButton(page).click()

      await expect(
        dialog(page).getByText('Ya existe un cliente con este RNC.'),
      ).toBeVisible()
      await expect(dialog(page)).toBeVisible()
    })

    test('changing the type of the document empties the number of the client being edited (ADR 0104)', async ({
      page,
      goto,
      request,
    }) => {
      const name = `Cambia de tipo ${unique()}`
      await createViaApi(request, {
        documentType: 'rnc',
        documentNumber: newRnc(),
        businessName: name,
      })
      await goto('/clientes', { waitUntil: 'hydration' })
      await page.getByRole('button', { name: `Editar ${name}` }).click()
      await expect(numberInput(page)).not.toHaveValue('')

      await choose(page, typeSelect(page), 'Cédula')

      await expect(numberInput(page, 'Cédula')).toHaveValue('')
    })

    test('the provincia can be cleared, which also empties the municipio (S6)', async ({
      page,
      goto,
      request,
    }) => {
      const name = `Quita provincia ${unique()}`
      await createViaApi(request, {
        documentType: 'rnc',
        documentNumber: newRnc(),
        businessName: name,
        province: '320000',
        municipality: '320100',
      })
      await goto('/clientes', { waitUntil: 'hydration' })
      await page.getByRole('button', { name: `Editar ${name}` }).click()

      // Reached and pressed with the keyboard only.
      const clear = dialog(page).getByRole('button', {
        name: 'Quitar provincia',
      })
      await provinceSelect(page).focus()
      await page.keyboard.press('Tab')
      await expect(clear).toBeFocused()
      await page.keyboard.press('Enter')
      await expect(provinceSelect(page)).toContainText(
        'Selecciona una provincia',
      )
      await expect(municipalitySelect(page)).toBeDisabled()

      await saveButton(page).click()
      await expect(dialog(page)).toBeHidden()
      const row = page.getByRole('row').filter({ hasText: name })
      await expect(row.getByText('—')).toHaveCount(2)
    })
  })
})

test.describe('mobile', () => {
  test.use({ viewport: { width: 390, height: 844 } })

  test('the modal almost fills the screen, leaving a strip of the list on top, with "Cancelar" and "Guardar" fixed at the bottom (ADR 0110)', async ({
    page,
    goto,
  }) => {
    await goto('/clientes', { waitUntil: 'hydration' })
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
    // A strip on top, as in the design (48 px), and it reaches the bottom of the screen.
    expect(box!.y).toBeGreaterThanOrEqual(30)
    expect(box!.y).toBeLessThanOrEqual(70)
    expect(box!.y + box!.height).toBeGreaterThanOrEqual(840)

    for (const name of ['Cancelar', 'Guardar']) {
      const button = dialog(page).getByRole('button', { name })
      await expect(button).toBeInViewport()
    }
  })

  test('the buttons stay in place while the form scrolls, and a client can be created (ADR 0110)', async ({
    page,
    goto,
  }) => {
    const name = `Cliente móvil ${unique()}`
    await goto('/clientes', { waitUntil: 'hydration' })
    await page.getByRole('button', { name: 'Nuevo', exact: true }).click()

    await numberInput(page).pressSequentially(newRnc())
    await nameInput(page).fill(name)
    await addressInput(page).scrollIntoViewIfNeeded()
    await expect(saveButton(page)).toBeInViewport()
    await saveButton(page).click()

    await expect(dialog(page)).toBeHidden()
    await expect(
      page.getByRole('button', { name: `Editar ${name}` }),
    ).toBeVisible()
  })

  test('tapping a card opens the modal to edit that client (ADR 0105)', async ({
    page,
    goto,
    request,
  }) => {
    const name = `Tarjeta ${unique()}`
    await createViaApi(request, {
      documentType: 'rnc',
      documentNumber: newRnc(),
      businessName: name,
    })
    await goto('/clientes', { waitUntil: 'hydration' })

    await page.getByRole('button', { name: `Editar ${name}` }).click()

    await expect(
      page.getByRole('dialog', { name: 'Editar cliente' }),
    ).toBeVisible()
    await expect(nameInput(page)).toHaveValue(name)
  })
})
