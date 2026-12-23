/**
 * The invoice list page (T6 of `odd/tasks/listado-de-facturas.md`: S2, S3, S5, S11–S13).
 * Written RED first: each test names the spec or ADR it proves.
 * The texts come from the approved design (T2, canvas v122).
 *
 * The list is answered here, without the demo's delay or its saved data, by a fresh store with the
 * 25 seed invoices (S14) and the demo's real rules.
 */
import type { Page } from '@playwright/test'
import { expect, test } from '@nuxt/test-utils/playwright'
import { todayInSantoDomingo } from '@ecf/shared'
import type { InvoiceListItem } from '@ecf/shared'
import {
  routeDemo,
  unrouteDemo,
  type DemoRoute,
} from '../../../playwright/demo'
import { signIn } from '../../../playwright/sign-in'
import { SEED_CLIENTES } from '../../../demo/clientes-seed'
import { createClientesStore } from '../../../demo/clientes-store'
import { facturasSeed } from '../../../demo/facturas-seed'
import { createFacturasStore } from '../../../demo/facturas-store'
import { SEED_SERVICIOS } from '../../../demo/servicios-seed'
import { createServiciosStore } from '../../../demo/servicios-store'

const today = todayInSantoDomingo()
const store = createFacturasStore({
  clientes: createClientesStore(SEED_CLIENTES),
  servicios: createServiciosStore(SEED_SERVICIOS),
  sequenceAuthorizedOn: today,
  seed: facturasSeed(today),
})

const isList = (url: URL) => url.pathname === '/api/facturas'

/** The query as the store reads it: a repeated parameter is a list. */
function queryOf(url: string): Record<string, string | string[]> {
  const params = new URL(url).searchParams
  return Object.fromEntries(
    [...new Set(params.keys())].map((key) => {
      const values = params.getAll(key)
      return [key, values.length > 1 ? values : values[0]!]
    }),
  )
}

/** The seed items of a page, to compare with the screen. */
const seedItems = (page = 1): InvoiceListItem[] =>
  store.list({ page: String(page) }).body.items

const answerSeed = (route: DemoRoute) =>
  route.request().method() === 'GET'
    ? route.fulfill({ json: store.list(queryOf(route.request().url())).body })
    : route.fallback()

test.beforeEach(async ({ context, baseURL, page }) => {
  await signIn(context, baseURL)
  await routeDemo(page, isList, answerSeed)
  // Opening an invoice answers from the same store as the list.
  await routeDemo(page, '**/api/facturas/*', (route) => {
    const id = new URL(route.request().url()).pathname.split('/').pop()!
    const { status, body } = store.get(id)
    return route.fulfill({ status, json: body })
  })
})

const rows = (page: Page) =>
  page.getByRole('row').filter({ has: page.getByRole('cell') })
const cards = (page: Page) =>
  page.getByRole('listitem').getByRole('link', { name: /^Abrir factura/ })
const pagination = (page: Page) =>
  page.getByRole('navigation', { name: 'Paginación' })
// Nuxt has its own `role="status"` (the route announcer), so the skeleton is found by its text.
const loadingRegion = (page: Page) =>
  page.getByRole('status').filter({ hasText: 'Cargando facturas' })

/** Holds the answer of the list until the test calls `release`, so the loading state can be checked. */
async function holdList(page: Page) {
  let release: () => void = () => {}
  const released = new Promise<void>((resolve) => (release = resolve))
  await routeDemo(page, isList, async (route) => {
    await released
    await route.fallback() // the seed answer of `beforeEach`
  })
  return release
}

test.describe('desktop', () => {
  test('shows the first 10 of 25 invoices, newest first, with the five columns (S5, S11, ADR 0168)', async ({
    page,
    goto,
  }) => {
    await goto('/facturas', { waitUntil: 'hydration' })

    for (const name of ['e-NCF', 'Fecha', 'Cliente', 'Total', 'Estado']) {
      await expect(
        page.getByRole('columnheader', { name, exact: true }),
      ).toBeVisible()
    }
    await expect(page.getByText('25 facturas', { exact: true })).toBeVisible()
    await expect(rows(page)).toHaveCount(10)
    const items = seedItems()
    for (const [index, item] of items.entries()) {
      await expect(rows(page).nth(index)).toContainText(item.encf)
    }
  })

  test('a row shows e-NCF, date, client, total and the estado without "e-CF" (S11, ADR 0176)', async ({
    page,
    goto,
  }) => {
    await goto('/facturas', { waitUntil: 'hydration' })

    // The seed: two hours of support at RD$4,000.00 plus 18 % of ITBIS, issued today.
    const [year, month, day] = today.split('-')
    const first = rows(page).filter({ hasText: 'RD$9,440.00' }).first()
    await expect(first).toContainText(/E31\d{10}/)
    await expect(first).toContainText(`${day}/${month}/${year}`)
    await expect(first.getByText('En proceso', { exact: true })).toBeVisible()

    // A 32 without a client (ADR 0049).
    await expect(
      rows(page).filter({ hasText: 'Consumidor final' }).first(),
    ).toContainText(/E32\d{10}/)
    await expect(
      rows(page).getByText('Aceptado condicional', { exact: true }),
    ).toHaveCount(1)
    await expect(
      rows(page).getByText('Rechazado', { exact: true }),
    ).toHaveCount(1)
  })

  test('a click anywhere on the row opens the invoice, and there is no edit action (S11, ADR 0169)', async ({
    page,
    goto,
  }) => {
    const item = seedItems()[2]!
    await goto('/facturas', { waitUntil: 'hydration' })
    await expect(page.getByRole('button', { name: /Editar/ })).toHaveCount(0)

    await rows(page).filter({ hasText: item.encf }).getByText(/RD\$/).click()

    await expect(page).toHaveURL(new RegExp(`/facturas/${item.id}$`))
    await expect(
      page.getByRole('heading', { level: 1, name: item.encf }),
    ).toBeVisible()
  })

  test('the row takes the focus, says that it opens the invoice, and Enter opens it (S11, ADR 0169)', async ({
    page,
    goto,
  }) => {
    const item = seedItems()[0]!
    await goto('/facturas', { waitUntil: 'hydration' })

    const row = page.getByRole('row', {
      name: new RegExp(`Abrir factura ${item.encf}`),
    })
    await row.focus()
    await expect(row).toBeFocused()
    await page.keyboard.press('Enter')

    await expect(page).toHaveURL(new RegExp(`/facturas/${item.id}$`))
  })

  test('numbered pages: the page goes to the URL and the footer says where you are (S2, S5, ADRs 0159, 0177)', async ({
    page,
    goto,
  }) => {
    await goto('/facturas', { waitUntil: 'hydration' })
    await expect(page.getByText('Mostrando 1–10 de 25')).toBeVisible()
    const nav = pagination(page)
    await expect(
      nav.getByRole('button', { name: 'Página 1', exact: true }),
    ).toHaveAttribute('aria-current', 'page')
    await expect(
      nav.getByRole('button', { name: 'Página anterior' }),
    ).toBeDisabled()
    // The design has previous and next, not first and last.
    await expect(nav.getByRole('button')).toHaveCount(5)

    await nav.getByRole('button', { name: 'Página 3', exact: true }).click()

    await expect(page).toHaveURL(/\/facturas\?page=3$/)
    await expect(rows(page)).toHaveCount(5)
    await expect(page.getByText('Mostrando 21–25 de 25')).toBeVisible()
    await expect(
      nav.getByRole('button', { name: 'Página siguiente' }),
    ).toBeDisabled()

    await nav.getByRole('button', { name: 'Página anterior' }).click()
    await expect(page).toHaveURL(/\/facturas\?page=2$/)
    await expect(page.getByText('Mostrando 11–20 de 25')).toBeVisible()
  })

  test('"back" from an invoice returns to the same page of the list (S10, ADR 0166)', async ({
    page,
    goto,
  }) => {
    const item = seedItems(2)[0]!
    await goto('/facturas?page=2', { waitUntil: 'hydration' })
    // Every request of the list from here on: opening an invoice must not ask for the list again.
    await expect(rows(page)).toHaveCount(10)
    let calls = 0
    await routeDemo(page, isList, async (route) => {
      calls++
      await route.fallback()
    })

    await rows(page).filter({ hasText: item.encf }).click()
    await expect(
      page.getByRole('heading', { level: 1, name: item.encf }),
    ).toBeVisible()
    expect(calls).toBe(0)

    await page.goBack()
    await expect(page).toHaveURL(/\/facturas\?page=2$/)
    await expect(rows(page).first()).toContainText(item.encf)
  })

  test('one page of results has no pagination (ADR 0177)', async ({
    page,
    goto,
  }) => {
    // The filter bar comes in T7; the list already reads the filters from the URL.
    await goto('/facturas?status=rechazado', { waitUntil: 'hydration' })

    await expect(page.getByText('3 facturas', { exact: true })).toBeVisible()
    await expect(rows(page)).toHaveCount(3)
    await expect(pagination(page)).toHaveCount(0)
    await expect(page.getByText(/^Mostrando/)).toHaveCount(0)
  })

  test('shows a skeleton while the list loads, announced to screen readers, then the table (S13)', async ({
    page,
    goto,
  }) => {
    const release = await holdList(page)
    await goto('/facturas', { waitUntil: 'hydration' })

    await expect(loadingRegion(page)).toBeVisible()
    await expect(page.getByRole('table')).toHaveCount(0)

    release()

    await expect(page.getByRole('table')).toBeVisible()
    await expect(loadingRegion(page)).toHaveCount(0)
  })

  test('changing the page with the keyboard keeps the focus in the pagination while it loads (WCAG)', async ({
    page,
    goto,
  }) => {
    await goto('/facturas', { waitUntil: 'hydration' })
    const second = pagination(page).getByRole('button', {
      name: 'Página 2',
      exact: true,
    })
    await second.focus()
    await page.keyboard.press('Enter')

    await expect(page.getByText('Mostrando 11–20 de 25')).toBeVisible()
    await expect(rows(page)).toHaveCount(10)
    await expect(second).toBeFocused()
  })

  test('with no invoices it shows "Aún no tienes facturas" with "Nueva factura" once (S13, ADR 0171)', async ({
    page,
    goto,
  }) => {
    await routeDemo(page, isList, (route) =>
      route.fulfill({ json: { items: [], total: 0, totalUnfiltered: 0 } }),
    )
    await goto('/facturas', { waitUntil: 'hydration' })

    await expect(page.getByText('Aún no tienes facturas')).toBeVisible()
    await expect(
      page.getByText(
        'Emite tu primera factura de crédito fiscal o de consumo y aparecerá aquí.',
      ),
    ).toBeVisible()
    // Only the button of the empty state: the toolbar is hidden, as in the design.
    await page.getByRole('link', { name: 'Nueva factura' }).click()
    await expect(page).toHaveURL(/\/facturas\/nueva$/)
  })

  test('with no match it shows its own empty state, and "Limpiar filtros" shows every invoice (S13, ADR 0171)', async ({
    page,
    goto,
  }) => {
    await goto('/facturas?from=2020-01-01&to=2020-01-31', {
      waitUntil: 'hydration',
    })

    await expect(
      page.getByText('Ninguna factura coincide con los filtros'),
    ).toBeVisible()
    await expect(
      page.getByText('Prueba con otro periodo, cliente o estado.'),
    ).toBeVisible()
    await expect(page.getByRole('table')).toHaveCount(0)

    // The filter bar has its own "Limpiar filtros" (T7); this is the one of the empty state, after the bar.
    await page.getByRole('button', { name: 'Limpiar filtros' }).last().click()

    await expect(page).toHaveURL(/\/facturas$/)
    await expect(rows(page)).toHaveCount(10)
  })

  test('a page after the last one says it does not exist and links to page 1, keeping the filters (S5, ADR 0180)', async ({
    page,
    goto,
  }) => {
    await goto('/facturas?page=9&type=31', { waitUntil: 'hydration' })

    await expect(page.getByText('Esta página no existe')).toBeVisible()
    await expect(page).toHaveURL(/page=9/)
    await expect(page.getByRole('table')).toHaveCount(0)
    await expect(pagination(page)).toHaveCount(0)

    await page.getByRole('link', { name: 'Ir a la página 1' }).click()

    await expect(page).toHaveURL(/\/facturas\?type=31$/)
    await expect(rows(page)).toHaveCount(10)
  })

  test('shows an alert with "Reintentar" when the list fails, and Reintentar loads it without reloading the page (S13)', async ({
    page,
    goto,
  }) => {
    const failing = (route: DemoRoute) =>
      route.fulfill({ status: 500, json: { message: 'boom' } })
    await routeDemo(page, isList, failing)
    await goto('/facturas', { waitUntil: 'hydration' })

    const alert = page.getByRole('alert')
    await expect(alert).toContainText('No se pudieron cargar las facturas')
    await expect(alert).toContainText(
      'Revisa tu conexión e inténtalo de nuevo.',
    )
    await expect(page.getByRole('table')).toHaveCount(0)

    await unrouteDemo(page, isList, failing)
    await alert.getByRole('button', { name: 'Reintentar' }).click()

    await expect(rows(page)).toHaveCount(10)
    await expect(page.getByRole('alert')).toHaveCount(0)
  })

  // The demo itself, not the answer of beforeEach: GET /api/facturas end to end.
  test('the demo itself answers the first page (S4, S14)', async ({
    page,
    goto,
  }) => {
    await unrouteDemo(page, isList, answerSeed)
    await goto('/facturas', { waitUntil: 'hydration' })

    await expect(page.getByText(/^\d+ facturas$/)).toBeVisible()
    await expect(rows(page)).toHaveCount(10)
  })
})

test.describe('mobile', () => {
  test.use({ viewport: { width: 390, height: 844 } })

  test('shows one card per invoice instead of a table, with the five facts, and it opens the invoice (S3, S12, ADR 0170)', async ({
    page,
    goto,
  }) => {
    const item = seedItems()[0]!
    const [year, month, day] = item.issueDate.split('-')
    await goto('/facturas', { waitUntil: 'hydration' })

    await expect(cards(page)).toHaveCount(10)
    await expect(page.getByRole('table')).toHaveCount(0)
    const card = cards(page).filter({ hasText: item.encf })
    await expect(card).toContainText(item.buyerName ?? 'Consumidor final')
    await expect(card).toContainText(/RD\$[\d,]+\.\d{2}/)
    await expect(card).toContainText(`${day}/${month}/${year}`)
    await expect(card).toContainText('En proceso')

    await card.click()
    await expect(page).toHaveURL(new RegExp(`/facturas/${item.id}$`))
  })

  test('does not build the hidden table or its pages; turning the screen changes the view (ADR 0229)', async ({
    page,
    goto,
  }) => {
    await goto('/facturas', { waitUntil: 'hydration' })
    await expect(cards(page)).toHaveCount(10)
    // `locator` also finds what CSS hides, unlike `getByRole`.
    await expect(page.locator('table')).toHaveCount(0)
    await expect(page.locator('[aria-label="Paginación"]')).toHaveCount(1)

    await page.setViewportSize({ width: 1024, height: 768 })
    await expect(rows(page)).toHaveCount(10)
    await expect(cards(page)).toHaveCount(0)

    await page.setViewportSize({ width: 390, height: 844 })
    await expect(cards(page)).toHaveCount(10)
    await expect(page.locator('table')).toHaveCount(0)
  })

  test('the footer is previous, "Página 1 de 3" and next (ADR 0177)', async ({
    page,
    goto,
  }) => {
    await goto('/facturas', { waitUntil: 'hydration' })
    const nav = pagination(page)
    await expect(nav.getByText('Página 1 de 3')).toBeVisible()
    await expect(nav.getByRole('button')).toHaveCount(2)
    await expect(
      nav.getByRole('button', { name: 'Página anterior' }),
    ).toBeDisabled()

    await nav.getByRole('button', { name: 'Página siguiente' }).click()
    await expect(page).toHaveURL(/\/facturas\?page=2$/)
    await expect(nav.getByText('Página 2 de 3')).toBeVisible()

    await nav.getByRole('button', { name: 'Página siguiente' }).click()
    await expect(cards(page)).toHaveCount(5)
    await expect(
      nav.getByRole('button', { name: 'Página siguiente' }),
    ).toBeDisabled()
  })

  test('the button to create says "Nueva" (ADR 0178)', async ({
    page,
    goto,
  }) => {
    await goto('/facturas', { waitUntil: 'hydration' })
    await page.getByRole('link', { name: 'Nueva', exact: true }).click()
    await expect(page).toHaveURL(/\/facturas\/nueva$/)
  })

  test('shows card skeletons while loading (S13)', async ({ page, goto }) => {
    const release = await holdList(page)
    await goto('/facturas', { waitUntil: 'hydration' })

    await expect(loadingRegion(page)).toBeVisible()
    release()
    await expect(cards(page)).toHaveCount(10)
  })
})

/**
 * The filter bar (T7: S1, S7–S10; ADRs 0162, 0164, 0165, 0167, 0174, 0175, 0178).
 * The seed (S14) has 2 invoices of today, 9 of type 32, 3 rechazadas and 3 of the first sample client.
 */
const filterBar = (page: Page) => page.getByRole('group', { name: 'Filtros' })
const fechaButton = (page: Page) =>
  filterBar(page).getByRole('button', { name: /^Fecha:/ })
// The value is part of the name ("Estado: Rechazado"), so a screen reader hears what is filtered.
const combobox = (page: Page, name: string) =>
  filterBar(page).getByRole('button', { name: new RegExp(`^${name}:`) })
const firstCliente = SEED_CLIENTES[0]!

/** The URL search params, to check the filters the page keeps (S10). */
const searchOf = (page: Page) => new URL(page.url()).searchParams

test.describe('filters, desktop', () => {
  test('the four filters say "Todas" and "Todos", and there is no "Limpiar filtros" without filters (S1, ADR 0174)', async ({
    page,
    goto,
  }) => {
    await goto('/facturas', { waitUntil: 'hydration' })

    await expect(fechaButton(page)).toHaveText(/Fecha:\s*Todas/)
    await expect(combobox(page, 'Cliente')).toHaveText(/Cliente:\s*Todos/)
    await expect(combobox(page, 'Tipo')).toHaveText(/Tipo:\s*Todos/)
    await expect(combobox(page, 'Estado')).toHaveText(/Estado:\s*Todos/)
    await expect(
      page.getByRole('button', { name: 'Limpiar filtros' }),
    ).toHaveCount(0)
  })

  test('the date shortcut "Hoy" filters at once and goes to the URL (S7, S10, ADRs 0162, 0167)', async ({
    page,
    goto,
  }) => {
    await goto('/facturas', { waitUntil: 'hydration' })
    await fechaButton(page).click()

    const menu = page.getByRole('dialog', { name: /^Fecha:/ })
    await expect(menu.getByRole('radio', { name: 'Todas' })).toHaveAttribute(
      'aria-checked',
      'true',
    )
    await menu.getByRole('radio', { name: 'Hoy' }).click()

    await expect(page).toHaveURL(new RegExp(`from=${today}&to=${today}`))
    await expect(rows(page)).toHaveCount(2)
    await expect(page.getByText('2 facturas', { exact: true })).toBeVisible()
    await expect(fechaButton(page)).toHaveText(/Fecha:\s*Hoy/)
  })

  test('"Personalizado" is a range on the calendar, and the button says it (S7, ADR 0175)', async ({
    page,
    goto,
  }) => {
    // The month before this one is wholly in the past, so its days 1 and 15 can always be chosen.
    const [year, month] = today.split('-').map(Number) as [number, number]
    const previous = new Date(Date.UTC(year, month - 2, 1))
    const yyyy = previous.getUTCFullYear()
    const mm = String(previous.getUTCMonth() + 1).padStart(2, '0')

    await goto('/facturas', { waitUntil: 'hydration' })
    await fechaButton(page).click()
    const menu = page.getByRole('dialog', { name: /^Fecha:/ })
    await menu.getByRole('radio', { name: 'Personalizado' }).click()
    await menu.getByRole('button', { name: 'Mes anterior' }).click()
    const days = menu.getByRole('gridcell')
    await days.getByText('1', { exact: true }).first().click()
    await days.getByText('15', { exact: true }).first().click()

    await expect(page).toHaveURL(
      new RegExp(`from=${yyyy}-${mm}-01&to=${yyyy}-${mm}-15`),
    )
    const range = `Del 01/${mm}/${yyyy} al 15/${mm}/${yyyy}`
    await expect(menu.getByText(range)).toBeVisible()
    await expect(fechaButton(page)).toHaveText(new RegExp(`Fecha:\\s*${range}`))
  })

  test('the cliente filter searches the clients and filters by one (S8, ADR 0164)', async ({
    page,
    goto,
  }) => {
    await goto('/facturas', { waitUntil: 'hydration' })
    await combobox(page, 'Cliente').click()
    await page.getByRole('combobox', { name: 'Buscar cliente' }).fill('Ferre')
    await page.getByRole('option', { name: firstCliente.businessName }).click()

    await expect(page).toHaveURL(new RegExp(`clienteId=${firstCliente.id}`))
    await expect(rows(page)).toHaveCount(3)
    for (const row of await rows(page).all())
      await expect(row).toContainText(firstCliente.businessName)
    await expect(combobox(page, 'Cliente')).toHaveText(
      new RegExp(`Cliente:\\s*${firstCliente.businessName}`),
    )
  })

  test('tipo and estado take several values, named with commas (S9, ADRs 0165, 0174)', async ({
    page,
    goto,
  }) => {
    await goto('/facturas', { waitUntil: 'hydration' })

    await combobox(page, 'Tipo').click()
    await page.getByRole('option', { name: '32 · Consumo' }).click()
    await page.keyboard.press('Escape')
    await expect(page).toHaveURL(/type=32/)
    await expect(page.getByText('9 facturas', { exact: true })).toBeVisible()

    await combobox(page, 'Estado').click()
    await page.getByRole('option', { name: 'Rechazado' }).click()
    await page.getByRole('option', { name: 'En proceso' }).click()
    await page.keyboard.press('Escape')

    await expect(page).toHaveURL(/status=rechazado&status=en-proceso/)
    await expect(combobox(page, 'Estado')).toHaveText(
      /Estado:\s*Rechazado, En proceso/,
    )
    // Type 32 and (rechazado or en proceso): days 0, 1 and 25 of the seed.
    await expect(rows(page)).toHaveCount(3)
  })

  test('a filter from page 2 goes back to page 1 (S10, ADR 0167)', async ({
    page,
    goto,
  }) => {
    await goto('/facturas?page=2', { waitUntil: 'hydration' })
    await combobox(page, 'Estado').click()
    await page.getByRole('option', { name: 'Rechazado' }).click()
    await page.keyboard.press('Escape')

    await expect(page).toHaveURL(/\/facturas\?status=rechazado$/)
    await expect(rows(page)).toHaveCount(3)
  })

  test('"Limpiar filtros" in the bar removes every filter (S10, ADR 0174)', async ({
    page,
    goto,
  }) => {
    await goto(
      `/facturas?type=31&status=aceptado&clienteId=${firstCliente.id}`,
      {
        waitUntil: 'hydration',
      },
    )
    await expect(combobox(page, 'Cliente')).toHaveText(
      new RegExp(firstCliente.businessName),
    )

    await filterBar(page)
      .getByRole('button', { name: 'Limpiar filtros' })
      .click()

    await expect(page).toHaveURL(/\/facturas$/)
    expect([...searchOf(page).keys()]).toEqual([])
    await expect(rows(page)).toHaveCount(10)
    await expect(fechaButton(page)).toHaveText(/Fecha:\s*Todas/)
  })
})

test.describe('filters, mobile', () => {
  test.use({ viewport: { width: 390, height: 844 } })

  test('"Filtros" opens a bottom panel that filters at once; "Ver N facturas" only closes it (ADR 0178)', async ({
    page,
    goto,
  }) => {
    await goto('/facturas', { waitUntil: 'hydration' })
    await page.getByRole('button', { name: 'Filtros', exact: true }).click()

    const panel = page.getByRole('dialog', { name: 'Filtros' })
    await expect(panel.getByText('Fecha de emisión')).toBeVisible()
    await panel.getByRole('checkbox', { name: 'Rechazado' }).click()

    // Already applied: the URL and the button change before the panel closes.
    await expect(page).toHaveURL(/status=rechazado/)
    await panel.getByRole('button', { name: 'Ver 3 facturas' }).click()

    await expect(panel).toBeHidden()
    await expect(cards(page)).toHaveCount(3)
    await expect(
      page.getByRole('button', { name: 'Filtros, 1 activo' }),
    ).toBeVisible()
  })

  test('the date chips and "Limpiar filtros" of the panel (S7, ADR 0178)', async ({
    page,
    goto,
  }) => {
    await goto('/facturas', { waitUntil: 'hydration' })
    await page.getByRole('button', { name: 'Filtros', exact: true }).click()
    const panel = page.getByRole('dialog', { name: 'Filtros' })

    await panel.getByRole('button', { name: 'Hoy' }).click()
    await expect(page).toHaveURL(new RegExp(`from=${today}&to=${today}`))
    await expect(panel.getByRole('button', { name: 'Hoy' })).toHaveAttribute(
      'aria-pressed',
      'true',
    )
    await expect(
      panel.getByRole('button', { name: 'Ver 2 facturas' }),
    ).toBeVisible()

    await panel.getByRole('button', { name: 'Limpiar filtros' }).click()
    await expect(page).toHaveURL(/\/facturas$/)
    await expect(
      panel.getByRole('button', { name: 'Ver 25 facturas' }),
    ).toBeVisible()
  })
})
