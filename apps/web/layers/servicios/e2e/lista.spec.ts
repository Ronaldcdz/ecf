/**
 * The services list page (T7 of `odd/tasks/gestion-de-servicios.md`: S1, S12, S14).
 * Written RED first: each test names the spec or ADR it proves.
 * The texts come from the approved design (T2, canvas v108). The mock API answers the 20 seed
 * services (S13) after 600 ms; where a test needs another answer, it replaces the response of
 * `GET /api/servicios` with Playwright's `page.route`.
 */
import type { Page, Route } from '@playwright/test'
import { expect, test } from '@nuxt/test-utils/playwright'
import { signIn } from '../../../playwright/sign-in'
import { SEED_SERVICIOS } from '../../../server/utils/servicios-seed'

const LIST_URL = '**/api/servicios'

// The mock keeps its services in memory while the dev server runs, and the modal tests (T8)
// create and edit services on that same server. So these tests do not depend on the mock's
// state: the list route answers the seed through Playwright, and a test that needs another
// answer registers its own route, which Playwright tries first.
const answerSeed = (route: Route) =>
  route.request().method() === 'GET'
    ? route.fulfill({ json: SEED_SERVICIOS })
    : route.fallback()

test.beforeEach(async ({ context, baseURL, page }) => {
  await signIn(context, baseURL)
  await page.route(LIST_URL, answerSeed)
})

// Only the rows of services: `UTable` also renders an empty decorative row, and the header row has no cells.
const rows = (page: Page) =>
  page.getByRole('row').filter({ has: page.getByRole('cell') })
// Nuxt has its own `role="status"` (the route announcer), so the skeleton is found by its text.
const loadingRegion = (page: Page) =>
  page.getByRole('status').filter({ hasText: 'Cargando servicios' })
const searchBox = (page: Page) =>
  page.getByRole('searchbox', { name: 'Buscar servicios' })
const editButtons = (page: Page) =>
  page.getByRole('button', { name: /^Editar / })

/** Holds the answer of the list route until the test calls `release`, so a state can be checked. */
function holdList(page: Page) {
  let release: () => void = () => {}
  const released = new Promise<void>((resolve) => (release = resolve))
  const ready = page.route(LIST_URL, async (route: Route) => {
    await released
    await route.fallback() // the seed answer of `beforeEach`
  })
  return { release, ready }
}

test.describe('desktop', () => {
  test('lists the 20 services, A to Z by name, with the columns of the design (S1, S12, ADR 0130)', async ({
    page,
    goto,
  }) => {
    await goto('/servicios', { waitUntil: 'hydration' })

    await expect(
      page.getByRole('heading', { name: 'Servicios', level: 1 }),
    ).toBeVisible()
    for (const name of [
      'Nombre',
      'Bien o servicio',
      'Precio sin ITBIS',
      'Tasa de ITBIS',
    ]) {
      await expect(page.getByRole('columnheader', { name })).toBeVisible()
    }
    await expect(
      page.getByRole('button', { name: 'Nuevo servicio' }),
    ).toBeVisible()
    await expect(page.getByText('20 servicios', { exact: true })).toBeVisible()
    await expect(rows(page)).toHaveCount(20)
    await expect(rows(page).nth(0)).toContainText('Agua purificada en botellón')
    await expect(rows(page).nth(19)).toContainText('Tóner para impresora láser')
  })

  test('shows type, price without ITBIS, rate and the description under the name, or "—" (S2, S12, ADRs 0133, 0134)', async ({
    page,
    goto,
  }) => {
    await goto('/servicios', { waitUntil: 'hydration' })

    const consultoria = rows(page).filter({
      hasText: 'Consultoría contable por hora',
    })
    await expect(consultoria).toContainText(
      'Revisión de libros, conciliaciones y asesoría fiscal.',
    )
    await expect(consultoria).toContainText('Servicio')
    await expect(consultoria).toContainText('RD$2,500.00')
    await expect(consultoria).toContainText('18 %')

    const mouse = rows(page).filter({ hasText: 'Mouse inalámbrico' })
    await expect(mouse).toContainText('Bien')
    await expect(mouse).toContainText('RD$850.50')
    await expect(mouse).toContainText('16 %')
    await expect(mouse.getByText('—')).toHaveCount(1) // no description

    await expect(
      rows(page).filter({ hasText: 'Exportación de servicios de traducción' }),
    ).toContainText('0 %')
    await expect(rows(page).filter({ hasText: 'Arroz selecto' })).toContainText(
      'Exento',
    )
  })

  test('every row has an "Editar <nombre>" button (S12)', async ({
    page,
    goto,
  }) => {
    await goto('/servicios', { waitUntil: 'hydration' })
    await expect(
      page.getByRole('button', { name: 'Editar Diseño de logotipo' }),
    ).toBeVisible()
    await expect(editButtons(page)).toHaveCount(20)
  })

  test('shows a skeleton while the list loads, announced to screen readers, then the table (S14)', async ({
    page,
    goto,
  }) => {
    const held = holdList(page)
    await held.ready
    await goto('/servicios', { waitUntil: 'hydration' })

    await expect(loadingRegion(page)).toBeVisible()
    await expect(page.getByText('Cargando servicios')).toBeAttached()
    await expect(page.getByRole('table')).toHaveCount(0)

    held.release()

    await expect(page.getByRole('table')).toBeVisible()
    await expect(loadingRegion(page)).toHaveCount(0)
  })

  test('the search matches name and description as the user types, ignoring accents (S12, ADR 0130)', async ({
    page,
    goto,
  }) => {
    await goto('/servicios', { waitUntil: 'hydration' })
    await expect(rows(page)).toHaveCount(20)

    await searchBox(page).fill('logotipo')
    await expect(rows(page)).toHaveCount(1)
    await expect(page.getByText('1 de 20 servicios')).toBeVisible()

    await searchBox(page).fill('videollamada')
    await expect(rows(page)).toHaveCount(1)
    await expect(rows(page).nth(0)).toContainText('Soporte técnico remoto')

    await searchBox(page).fill('toner')
    await expect(rows(page).nth(0)).toContainText('Tóner para impresora láser')
  })

  test('with no match it shows its own empty state, and "Limpiar búsqueda" empties the search (S14)', async ({
    page,
    goto,
  }) => {
    await goto('/servicios', { waitUntil: 'hydration' })

    await searchBox(page).fill('plomería')
    await expect(
      page.getByText('Ningún servicio coincide con la búsqueda'),
    ).toBeVisible()
    await expect(
      page.getByText(
        'Prueba con otro nombre o con una palabra de la descripción.',
      ),
    ).toBeVisible()
    await expect(page.getByRole('table')).toHaveCount(0)

    await page.getByRole('button', { name: 'Limpiar búsqueda' }).click()

    await expect(searchBox(page)).toHaveValue('')
    await expect(rows(page)).toHaveCount(20)
  })

  test('with no services it shows "Aún no tienes servicios" with "Nuevo servicio", and no search bar (S14)', async ({
    page,
    goto,
  }) => {
    await page.route(LIST_URL, (route) => route.fulfill({ json: [] }))
    await goto('/servicios', { waitUntil: 'hydration' })

    await expect(page.getByText('Aún no tienes servicios')).toBeVisible()
    await expect(
      page.getByText(
        'Agrega tu primer servicio con su precio y tasa de ITBIS para usarlo en tus facturas.',
      ),
    ).toBeVisible()
    await expect(
      page.getByRole('button', { name: 'Nuevo servicio' }),
    ).toBeVisible()
    await expect(searchBox(page)).toHaveCount(0)
    await expect(page.getByRole('table')).toHaveCount(0)
  })

  test('shows an alert with "Reintentar" when the list fails, and Reintentar loads it without reloading the page (S14)', async ({
    page,
    goto,
  }) => {
    const failing = (route: Route) =>
      route.fulfill({ status: 500, json: { message: 'boom' } })
    await page.route(LIST_URL, failing)
    await goto('/servicios', { waitUntil: 'hydration' })

    const alert = page.getByRole('alert')
    await expect(alert).toContainText('No se pudieron cargar los servicios')
    await expect(alert).toContainText(
      'Revisa tu conexión e inténtalo de nuevo.',
    )
    await expect(page.getByRole('table')).toHaveCount(0)

    // The server comes back: the same page, with no reload, shows the list.
    await page.unroute(LIST_URL, failing)
    await alert.getByRole('button', { name: 'Reintentar' }).click()

    await expect(page.getByRole('table')).toBeVisible()
    await expect(page.getByText('20 servicios', { exact: true })).toBeVisible()
    await expect(page.getByRole('alert')).toHaveCount(0)
  })

  test('loads the list once: coming back to the page does not ask for it again (S1, as clientes ADR 0088)', async ({
    page,
    goto,
  }) => {
    let calls = 0
    await page.route(LIST_URL, async (route) => {
      calls++
      await route.fallback() // the seed answer of `beforeEach`
    })
    await goto('/servicios', { waitUntil: 'hydration' })
    await expect(rows(page)).toHaveCount(20)

    await page.getByRole('link', { name: 'Clientes', exact: true }).click()
    await expect(page).toHaveURL(/\/clientes$/)
    // The rows come back from the shared state at once, so they prove nothing about the network.
    // Listen for a second GET for longer than the mock's 600 ms delay; it must never come
    // (reviews R3-002 and R3-001 of T7).
    const refetched = page
      .waitForRequest(
        (request) =>
          request.method() === 'GET' &&
          new URL(request.url()).pathname === '/api/servicios',
        { timeout: 1500 },
      )
      .then(
        () => true,
        () => false,
      )
    await page.getByRole('link', { name: 'Servicios', exact: true }).click()

    await expect(rows(page)).toHaveCount(20)
    expect(await refetched).toBe(false)
    expect(calls).toBe(1)
  })

  test('can be used with the keyboard: the search and the "Editar" buttons are focusable (design: accessibility)', async ({
    page,
    goto,
  }) => {
    await goto('/servicios', { waitUntil: 'hydration' })
    await searchBox(page).focus()
    await expect(searchBox(page)).toBeFocused()
    await page.keyboard.press('Tab')
    await expect(
      page.getByRole('button', { name: 'Nuevo servicio' }),
    ).toBeFocused()

    const firstEdit = editButtons(page).first()
    await firstEdit.focus()
    await expect(firstEdit).toBeFocused()
  })

  // The real mock route, not the seed answer of beforeEach: this also covers GET /api/servicios
  // end to end (review R3-001 of T5).
  test('the real mock route answers the 20 services, sorted, after its delay (S13)', async ({
    page,
    goto,
  }) => {
    await page.unroute(LIST_URL, answerSeed)
    await goto('/servicios', { waitUntil: 'hydration' })

    await expect(page.getByText(/^\d+ servicios?$/)).toBeVisible()
    // The test id names the cell text, so a change in the markup of the cell does not break it.
    const names = await page.getByTestId('servicio-name').allTextContents()
    expect(names.length).toBeGreaterThanOrEqual(20)
    expect(names).toEqual([...names].sort((a, b) => a.localeCompare(b, 'es')))
  })
})

test.describe('mobile', () => {
  test.use({ viewport: { width: 390, height: 844 } })

  test('shows one card per service instead of a table: name and price on top, type and "ITBIS <tasa>" below (ADR 0135)', async ({
    page,
    goto,
  }) => {
    await goto('/servicios', { waitUntil: 'hydration' })

    await expect(page.getByRole('table')).toHaveCount(0)
    const card = page.getByRole('button', {
      name: 'Editar Consultoría contable por hora',
    })
    await expect(card).toBeVisible()
    await expect(card).toContainText('RD$2,500.00')
    await expect(card).toContainText('Servicio')
    await expect(card).toContainText('ITBIS 18 %')
    await expect(
      page.getByRole('button', { name: 'Editar Arroz selecto' }),
    ).toContainText('ITBIS Exento')
    await expect(editButtons(page)).toHaveCount(20)
  })

  test('has the search and "Nuevo" in the toolbar, and the same count and search (ADR 0135)', async ({
    page,
    goto,
  }) => {
    await goto('/servicios', { waitUntil: 'hydration' })

    await expect(searchBox(page)).toBeVisible()
    await expect(searchBox(page)).toHaveAttribute(
      'placeholder',
      'Nombre o descripción',
    )
    // The design shortens the button to "Nuevo" on phones.
    await expect(
      page.getByRole('button', { name: 'Nuevo', exact: true }),
    ).toBeVisible()
    await expect(page.getByText('20 servicios', { exact: true })).toBeVisible()

    await searchBox(page).fill('logotipo')
    await expect(editButtons(page)).toHaveCount(1)
    await expect(page.getByText('1 de 20 servicios')).toBeVisible()
  })

  test('shows card skeletons while loading (S14)', async ({ page, goto }) => {
    const held = holdList(page)
    await held.ready
    await goto('/servicios', { waitUntil: 'hydration' })

    await expect(loadingRegion(page)).toBeVisible()
    held.release()
    await expect(editButtons(page)).toHaveCount(20)
  })
})
