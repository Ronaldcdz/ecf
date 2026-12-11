/**
 * The invoice list query as the page keeps it in the URL (odd/tasks/listado-de-facturas.md S5, S7, S10;
 * ADRs 0162, 0166, 0167). Plain functions, so they run without Nuxt.
 */
import { describe, expect, it } from 'vitest'
import type { InvoiceList, InvoiceListQuery } from '@ecf/shared'
import {
  applyFilters,
  DATE_SHORTCUTS,
  goToPage,
  hasFilters,
  isPageOutOfRange,
  listQueryFromRoute,
  NO_FILTERS,
  pageCount,
  shortcutOf,
  shortcutRange,
  toRouteQuery,
} from './invoice-list-query'

const CLIENTE_ID = '00000000-0000-4000-8000-000000000001'

function query(overrides: Partial<InvoiceListQuery> = {}): InvoiceListQuery {
  return { ...NO_FILTERS, ...overrides }
}

describe('date shortcuts (S7; ADR 0162)', () => {
  it('offers Hoy, Esta semana, Este mes and Mes pasado, in that order', () => {
    expect(DATE_SHORTCUTS.map((shortcut) => shortcut.label)).toEqual([
      'Hoy',
      'Esta semana',
      'Este mes',
      'Mes pasado',
    ])
  })

  // Wednesday 9 December 2026.
  const TODAY = '2026-12-09'

  it('Hoy is from today to today', () => {
    expect(shortcutRange('hoy', TODAY)).toEqual({
      from: '2026-12-09',
      to: '2026-12-09',
    })
  })

  it('Esta semana goes from Monday to Sunday', () => {
    expect(shortcutRange('esta-semana', TODAY)).toEqual({
      from: '2026-12-07',
      to: '2026-12-13',
    })
  })

  it('on a Sunday, Esta semana still starts on the Monday before', () => {
    expect(shortcutRange('esta-semana', '2026-12-13')).toEqual({
      from: '2026-12-07',
      to: '2026-12-13',
    })
  })

  it('on a Monday, Esta semana starts that same day, even across months', () => {
    expect(shortcutRange('esta-semana', '2026-11-30')).toEqual({
      from: '2026-11-30',
      to: '2026-12-06',
    })
  })

  it('Este mes goes from the 1st to the last day of the month', () => {
    expect(shortcutRange('este-mes', TODAY)).toEqual({
      from: '2026-12-01',
      to: '2026-12-31',
    })
    expect(shortcutRange('este-mes', '2028-02-10')).toEqual({
      from: '2028-02-01',
      to: '2028-02-29',
    })
  })

  it('Mes pasado is the whole previous month, across a year too', () => {
    expect(shortcutRange('mes-pasado', TODAY)).toEqual({
      from: '2026-11-01',
      to: '2026-11-30',
    })
    expect(shortcutRange('mes-pasado', '2027-01-15')).toEqual({
      from: '2026-12-01',
      to: '2026-12-31',
    })
  })

  it('recognizes the shortcut of a range, so the filter shows its name', () => {
    expect(shortcutOf('2026-12-07', '2026-12-13', TODAY)).toBe('esta-semana')
    expect(shortcutOf('2026-11-01', '2026-11-30', TODAY)).toBe('mes-pasado')
  })

  it('a range that is not a shortcut is "Personalizado" (null)', () => {
    expect(shortcutOf('2026-11-01', '2026-11-15', TODAY)).toBeNull()
    expect(shortcutOf(null, null, TODAY)).toBeNull()
  })

  // A shortcut saved in the URL keeps its dates: the next day it is a custom range, not "Hoy" again.
  it('a "Hoy" range from yesterday is no longer "Hoy"', () => {
    expect(shortcutOf('2026-12-08', '2026-12-08', TODAY)).toBeNull()
  })
})

describe('the URL query (S10; ADR 0166)', () => {
  it('reads the filters from the route query', () => {
    expect(
      listQueryFromRoute({
        page: '2',
        from: '2026-11-01',
        to: '2026-11-30',
        clienteId: CLIENTE_ID,
        type: '31',
        status: ['rechazado', 'en-proceso'],
      }),
    ).toEqual({
      page: 2,
      from: '2026-11-01',
      to: '2026-11-30',
      clienteId: CLIENTE_ID,
      type: [31],
      status: ['rechazado', 'en-proceso'],
    })
  })

  // Vue Router gives null for `?page` with no value and inside lists; the rest still applies.
  it('ignores empty values from the route instead of failing', () => {
    expect(
      listQueryFromRoute({ page: null, status: [null, 'aceptado'], type: '' }),
    ).toEqual(query({ status: ['aceptado'] }))
  })

  it('ignores parameters that are not filters', () => {
    expect(listQueryFromRoute({ utm: 'x' })).toEqual(NO_FILTERS)
  })

  it('writes only what differs from the defaults, so a list without filters has a clean URL', () => {
    expect(toRouteQuery(NO_FILTERS)).toEqual({})
  })

  it('writes every filter, and the page when it is not 1', () => {
    expect(
      toRouteQuery(
        query({
          page: 3,
          from: '2026-11-01',
          to: '2026-11-30',
          clienteId: CLIENTE_ID,
          type: [31, 32],
          status: ['aceptado'],
        }),
      ),
    ).toEqual({
      page: '3',
      from: '2026-11-01',
      to: '2026-11-30',
      clienteId: CLIENTE_ID,
      type: ['31', '32'],
      status: ['aceptado'],
    })
  })

  it('reading back what it wrote gives the same query', () => {
    const original = query({ page: 2, type: [32], status: ['rechazado'] })
    expect(listQueryFromRoute(toRouteQuery(original))).toEqual(original)
  })
})

describe('changing filters and pages (S10; ADR 0167)', () => {
  it('a filter change goes back to page 1 and keeps the other filters', () => {
    const current = query({ page: 4, type: [31] })
    expect(applyFilters(current, { status: ['aceptado'] })).toEqual(
      query({ type: [31], status: ['aceptado'] }),
    )
  })

  it('a page change keeps every filter', () => {
    const current = query({ type: [31], from: '2026-11-01' })
    expect(goToPage(current, 2)).toEqual({ ...current, page: 2 })
  })

  it('knows whether any filter is active, for "Limpiar filtros" (ADR 0174)', () => {
    expect(hasFilters(NO_FILTERS)).toBe(false)
    expect(hasFilters(query({ page: 3 }))).toBe(false)
    expect(hasFilters(query({ to: '2026-11-30' }))).toBe(true)
    expect(hasFilters(query({ clienteId: CLIENTE_ID }))).toBe(true)
    expect(hasFilters(query({ type: [32] }))).toBe(true)
    expect(hasFilters(query({ status: ['rechazado'] }))).toBe(true)
  })
})

describe('the pages of an answer (S5; ADRs 0160, 0177)', () => {
  const list = (total: number, items = 0): InvoiceList => ({
    items: Array.from({ length: items }, () => ({
      id: '5b2e7c1a-3d4f-4e6a-8b9c-0d1e2f3a4b5c',
      encf: 'E310000000001',
      type: 31,
      issueDate: '2026-12-04',
      buyerName: 'Ferretería El Progreso SRL',
      total: 7080,
      status: 'aceptado',
    })),
    total,
    totalUnfiltered: 30,
  })

  it('counts pages of 10 from the filtered total', () => {
    expect(pageCount(list(0))).toBe(0)
    expect(pageCount(list(10))).toBe(1)
    expect(pageCount(list(11))).toBe(2)
    expect(pageCount(list(25))).toBe(3)
  })

  // A page after the last one shows an empty state with a link to page 1 (decision of T5).
  it('a page with no invoices while the filters match some is out of range', () => {
    expect(isPageOutOfRange(list(3, 0))).toBe(true)
    expect(isPageOutOfRange(list(3, 3))).toBe(false)
    expect(isPageOutOfRange(list(0, 0))).toBe(false)
  })
})
