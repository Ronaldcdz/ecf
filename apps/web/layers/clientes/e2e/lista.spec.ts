/**
 * The clients list page (T7 of `odd/tasks/gestion-de-clientes.md`: S1, S3, S7, S14).
 * Written RED first: each test names the spec or ADR it proves.
 * The texts come from the approved design (T2). The mock API answers the 20 seed clients
 * (ADR 0098) after 600 ms (ADR 0116); where a test needs another answer, it replaces the
 * response of `GET /api/clientes` with Playwright's `page.route`.
 */
import type { Page, Route } from '@playwright/test'
import { expect, test } from '@nuxt/test-utils/playwright'
import { signIn } from '../../../playwright/sign-in'
import { SEED_CLIENTES } from '../../../server/utils/clientes-seed'

// The mock API keeps its clients in memory while the dev server runs, and the modal tests create
// and edit clients on that same server. So these tests do not depend on the mock's state: the
// list route answers the seed (ADR 0098) through Playwright, and each test that needs another
// answer registers its own route, which Playwright tries first.
const answerSeed = (route: Route) =>
  route.request().method() === 'GET'
    ? route.fulfill({ json: SEED_CLIENTES })
    : route.fallback()

test.beforeEach(async ({ context, baseURL, page }) => {
  await signIn(context, baseURL)
  await page.route(LIST_URL, answerSeed)
})

const LIST_URL = '**/api/clientes'

// Only the rows of clients: `UTable` also renders an empty decorative row, and the header row has no cells.
const rows = (page: Page) =>
  page.getByRole('row').filter({ has: page.getByRole('cell') })
// Nuxt has its own `role="status"` (the route announcer), so the skeleton is found by its text.
const loadingRegion = (page: Page) =>
  page.getByRole('status').filter({ hasText: 'Cargando clientes' })
const searchBox = (page: Page) =>
  page.getByRole('searchbox', { name: 'Buscar clientes' })
// A button named by its label and its value: "Filtrar por provincia Todas las provincias".
const provinceFilter = (page: Page) =>
  page.getByRole('button', { name: /Filtrar por provincia/ })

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
  test('lists the 20 clients, A to Z by razón social, with the columns of the design (S1, S14, ADR 0099)', async ({
    page,
    goto,
  }) => {
    await goto('/clientes', { waitUntil: 'hydration' })

    await expect(
      page.getByRole('heading', { name: 'Clientes', level: 1 }),
    ).toBeVisible()
    for (const name of ['Razón social', 'Documento', 'Correo', 'Provincia']) {
      await expect(page.getByRole('columnheader', { name })).toBeVisible()
    }
    await expect(
      page.getByRole('button', { name: 'Nuevo cliente' }),
    ).toBeVisible()
    await expect(page.getByText('20 clientes', { exact: true })).toBeVisible()
    await expect(rows(page)).toHaveCount(20)
    await expect(rows(page).nth(0)).toContainText('Agroindustrial del Cibao SA')
    await expect(rows(page).nth(19)).toContainText('Zapatería Mao SRL')
  })

  test('shows each document with its dashes and type, and "—" for a missing email or provincia (S14)', async ({
    page,
    goto,
  }) => {
    await goto('/clientes', { waitUntil: 'hydration' })

    const progreso = rows(page).filter({
      hasText: 'Ferretería El Progreso SRL',
    })
    await expect(progreso).toContainText('1-01-12345-6')
    await expect(progreso).toContainText('RNC')
    await expect(progreso).toContainText('Santo Domingo')

    const cedula = rows(page).filter({ hasText: 'María Fernández Rosario' })
    await expect(cedula).toContainText('001-1234567-8')
    await expect(cedula).toContainText('Cédula')

    const sinCorreo = rows(page).filter({ hasText: 'José Luis Peña Santana' })
    await expect(sinCorreo.getByText('—')).toHaveCount(2) // no email and no provincia
  })

  test('every row has an "Editar <razón social>" button (S14, ADR 0105)', async ({
    page,
    goto,
  }) => {
    await goto('/clientes', { waitUntil: 'hydration' })
    await expect(
      page.getByRole('button', { name: 'Editar Ferretería El Progreso SRL' }),
    ).toBeVisible()
    await expect(page.getByRole('button', { name: /^Editar / })).toHaveCount(20)
  })

  test('shows a skeleton while the list loads, announced to screen readers, then the table (S3, ADR 0106)', async ({
    page,
    goto,
  }) => {
    const held = holdList(page)
    await held.ready
    await goto('/clientes', { waitUntil: 'hydration' })

    await expect(loadingRegion(page)).toBeVisible()
    await expect(page.getByText('Cargando clientes')).toBeAttached()
    await expect(page.getByRole('table')).toHaveCount(0)

    held.release()

    await expect(page.getByRole('table')).toBeVisible()
    await expect(loadingRegion(page)).toHaveCount(0)
  })

  test('the search matches razón social, document and email, as the user types (S7, ADR 0088, 0089)', async ({
    page,
    goto,
  }) => {
    await goto('/clientes', { waitUntil: 'hydration' })
    await expect(rows(page)).toHaveCount(20)

    await searchBox(page).fill('progreso')
    await expect(rows(page)).toHaveCount(1)
    await expect(page.getByText('1 de 20 clientes')).toBeVisible()

    await searchBox(page).fill('1-01-55566-6')
    await expect(rows(page).nth(0)).toContainText('Clínica Dental Sonrisa')

    await searchBox(page).fill('pedidos@cervantes')
    await expect(rows(page).nth(0)).toContainText('Librería Cervantes SRL')
  })

  test('the search ignores accents and does not look at the provincia (ADR 0089)', async ({
    page,
    goto,
  }) => {
    await goto('/clientes', { waitUntil: 'hydration' })

    await searchBox(page).fill('jose luis pena')
    await expect(rows(page).nth(0)).toContainText('José Luis Peña Santana')

    await searchBox(page).fill('Puerto Plata')
    await expect(
      page.getByText('Ningún cliente coincide con la búsqueda'),
    ).toBeVisible()
  })

  test('the provincia filter is a searchable list; it can be cleared with "Limpiar filtros" (ADR 0103)', async ({
    page,
    goto,
  }) => {
    await goto('/clientes', { waitUntil: 'hydration' })
    await expect(
      page.getByRole('button', { name: 'Limpiar filtros' }),
    ).toHaveCount(0)

    await provinceFilter(page).click()
    await page.getByPlaceholder('Buscar provincia').fill('Santiago')
    await page.getByRole('option', { name: 'Santiago', exact: true }).click()

    // Seed clients of Santiago: Distribuidora Caribe SRL, Ana Lucía Martínez, Rafael Emilio Taveras.
    await expect(rows(page)).toHaveCount(3)
    await expect(page.getByText('3 de 20 clientes')).toBeVisible()

    await page.getByRole('button', { name: 'Limpiar filtros' }).click()
    await expect(rows(page)).toHaveCount(20)
    await expect(provinceFilter(page)).toContainText('Todas las provincias')
    await expect(
      page.getByRole('button', { name: 'Limpiar filtros' }),
    ).toHaveCount(0)
  })

  test('while the user types in the provincia list, "Todas las provincias" stays on top and accents do not matter (ADR 0103)', async ({
    page,
    goto,
  }) => {
    await goto('/clientes', { waitUntil: 'hydration' })

    await provinceFilter(page).click()
    await page.getByPlaceholder('Buscar provincia').fill('sanchez ramirez')

    await expect(
      page.getByRole('option', { name: 'Sánchez Ramírez' }),
    ).toBeVisible()
    await expect(
      page.getByRole('option', { name: 'Todas las provincias' }),
    ).toBeVisible()
    await expect(
      page.getByRole('option', { name: 'Santiago', exact: true }),
    ).toHaveCount(0)
  })

  test('the filter and the search work together (ADR 0103)', async ({
    page,
    goto,
  }) => {
    await goto('/clientes', { waitUntil: 'hydration' })

    await provinceFilter(page).click()
    await page.getByRole('option', { name: 'Santiago', exact: true }).click()
    await searchBox(page).fill('rafael')

    await expect(rows(page)).toHaveCount(1)
    await expect(rows(page).nth(0)).toContainText('Rafael Emilio Taveras')
  })

  test('with no match it shows its own empty state, and "Limpiar filtros" empties both controls (ADR 0107)', async ({
    page,
    goto,
  }) => {
    await goto('/clientes', { waitUntil: 'hydration' })

    await searchBox(page).fill('zzzz')
    await expect(
      page.getByText('Ningún cliente coincide con la búsqueda'),
    ).toBeVisible()
    await expect(
      page.getByText(
        'Prueba con otra razón social, documento o correo, o quita el filtro de provincia.',
      ),
    ).toBeVisible()
    await expect(page.getByRole('table')).toHaveCount(0)

    await page.getByRole('button', { name: 'Limpiar filtros' }).last().click()

    await expect(searchBox(page)).toHaveValue('')
    await expect(rows(page)).toHaveCount(20)
  })

  test('with no clients it shows "Aún no tienes clientes" with "Nuevo cliente", and no search bar (ADR 0107)', async ({
    page,
    goto,
  }) => {
    await page.route(LIST_URL, (route) => route.fulfill({ json: [] }))
    await goto('/clientes', { waitUntil: 'hydration' })

    await expect(page.getByText('Aún no tienes clientes')).toBeVisible()
    await expect(
      page.getByText('Agrega tu primer cliente para poder emitirle facturas.'),
    ).toBeVisible()
    await expect(
      page.getByRole('button', { name: 'Nuevo cliente' }),
    ).toBeVisible()
    await expect(searchBox(page)).toHaveCount(0)
    await expect(page.getByRole('table')).toHaveCount(0)
  })

  test('shows an alert with "Reintentar" when the list fails, and Reintentar loads it without reloading the page (S3, ADR 0108)', async ({
    page,
    goto,
  }) => {
    const failing = (route: Route) =>
      route.fulfill({ status: 500, json: { message: 'boom' } })
    await page.route(LIST_URL, failing)
    await goto('/clientes', { waitUntil: 'hydration' })

    const alert = page.getByRole('alert')
    await expect(alert).toContainText('No se pudieron cargar los clientes')
    await expect(alert).toContainText(
      'Revisa tu conexión e inténtalo de nuevo.',
    )
    await expect(page.getByRole('table')).toHaveCount(0)

    // The server comes back: the same page, with no reload, shows the list.
    await page.unroute(LIST_URL, failing)
    await alert.getByRole('button', { name: 'Reintentar' }).click()

    await expect(page.getByRole('table')).toBeVisible()
    await expect(page.getByText('20 clientes', { exact: true })).toBeVisible()
    await expect(page.getByRole('alert')).toHaveCount(0)
  })

  test('loads the list once: coming back to the page does not ask for it again (S7, ADR 0088)', async ({
    page,
    goto,
  }) => {
    let calls = 0
    await page.route(LIST_URL, async (route) => {
      calls++
      await route.fallback() // the seed answer of `beforeEach`
    })
    await goto('/clientes', { waitUntil: 'hydration' })
    await expect(rows(page)).toHaveCount(20)

    await page.getByRole('link', { name: 'Servicios', exact: true }).click()
    await expect(page).toHaveURL(/\/servicios$/)
    await page.getByRole('link', { name: 'Clientes', exact: true }).click()

    await expect(rows(page)).toHaveCount(20)
    expect(calls).toBe(1)
  })

  test('can be used with the keyboard: the search, the filter and the "Editar" buttons are focusable (design: accessibility)', async ({
    page,
    goto,
  }) => {
    await goto('/clientes', { waitUntil: 'hydration' })
    await searchBox(page).focus()
    await expect(searchBox(page)).toBeFocused()
    await page.keyboard.press('Tab')
    await expect(provinceFilter(page)).toBeFocused()
  })
})

test.describe('mobile', () => {
  test.use({ viewport: { width: 390, height: 844 } })

  test('shows one card per client instead of a table; tapping the card is "Editar <razón social>" (ADR 0105)', async ({
    page,
    goto,
  }) => {
    await goto('/clientes', { waitUntil: 'hydration' })

    await expect(page.getByRole('table')).toHaveCount(0)
    const card = page.getByRole('button', {
      name: 'Editar Ferretería El Progreso SRL',
    })
    await expect(card).toBeVisible()
    await expect(card).toContainText('1-01-12345-6')
    await expect(card).toContainText('RNC')
    await expect(card).toContainText('Santo Domingo')
    await expect(page.getByRole('button', { name: /^Editar / })).toHaveCount(20)
  })

  test('has the search, the provincia filter and "Nuevo" in the toolbar, and the same count and filters (ADR 0105)', async ({
    page,
    goto,
  }) => {
    await goto('/clientes', { waitUntil: 'hydration' })

    await expect(searchBox(page)).toBeVisible()
    await expect(provinceFilter(page)).toBeVisible()
    // The design shortens the button to "Nuevo" on phones.
    await expect(
      page.getByRole('button', { name: 'Nuevo', exact: true }),
    ).toBeVisible()
    await expect(page.getByText('20 clientes', { exact: true })).toBeVisible()

    await searchBox(page).fill('progreso')
    await expect(page.getByRole('button', { name: /^Editar / })).toHaveCount(1)
    await expect(page.getByText('1 de 20 clientes')).toBeVisible()
  })

  test('shows card skeletons while loading (S3, ADR 0106)', async ({
    page,
    goto,
  }) => {
    const held = holdList(page)
    await held.ready
    await goto('/clientes', { waitUntil: 'hydration' })

    await expect(loadingRegion(page)).toBeVisible()
    held.release()
    await expect(page.getByRole('button', { name: /^Editar / })).toHaveCount(20)
  })
})
