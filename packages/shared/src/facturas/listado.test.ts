import { describe, expect, it } from 'vitest'
import {
  INVOICES_PAGE_SIZE,
  invoiceListQuerySchema,
  invoiceListSchema,
} from './listado'

const INVOICE_ID = '5b2e7c1a-3d4f-4e6a-8b9c-0d1e2f3a4b5c'
const CLIENTE_ID = '3f0c2a52-7f43-4c1e-9b8e-2d6a4f1e9c01'

describe('INVOICES_PAGE_SIZE', () => {
  it('is 10 invoices per page (ADR 0160)', () => {
    expect(INVOICES_PAGE_SIZE).toBe(10)
  })
})

describe('invoiceListQuerySchema', () => {
  it('without parameters: page 1 and no filters, so the list shows every invoice', () => {
    expect(invoiceListQuerySchema.parse({})).toEqual({
      page: 1,
      from: null,
      to: null,
      clienteId: null,
      type: [],
      status: [],
    })
  })

  it('reads every filter from the URL query, where all values arrive as text', () => {
    expect(
      invoiceListQuerySchema.parse({
        page: '3',
        from: '2026-11-01',
        to: '2026-11-30',
        clienteId: CLIENTE_ID,
        type: '31',
        status: 'rechazado',
      }),
    ).toEqual({
      page: 3,
      from: '2026-11-01',
      to: '2026-11-30',
      clienteId: CLIENTE_ID,
      type: [31],
      status: ['rechazado'],
    })
  })

  it('a repeated parameter arrives as a list and keeps every value (ADR 0165)', () => {
    const query = invoiceListQuerySchema.parse({
      type: ['31', '32'],
      status: ['rechazado', 'en-proceso'],
    })
    expect(query.type).toEqual([31, 32])
    expect(query.status).toEqual(['rechazado', 'en-proceso'])
  })

  it('a value repeated twice counts once', () => {
    const query = invoiceListQuerySchema.parse({
      type: ['32', '32'],
      status: ['aceptado', 'aceptado'],
    })
    expect(query.type).toEqual([32])
    expect(query.status).toEqual(['aceptado'])
  })

  // A URL edited by hand is not an error: what is invalid is ignored and the rest still applies (ADR 0166).
  describe('ignores invalid values from a URL edited by hand', () => {
    it.each([['0'], ['-2'], ['1.5'], ['abc'], ['']])(
      'page "%s" goes back to page 1',
      (page) => {
        expect(invoiceListQuerySchema.parse({ page }).page).toBe(1)
      },
    )

    it('a date that is not YYYY-MM-DD is dropped', () => {
      const query = invoiceListQuerySchema.parse({
        from: '01/11/2026',
        to: '2026-02-30',
      })
      expect(query.from).toBeNull()
      expect(query.to).toBeNull()
    })

    it('a cliente that is not an id is dropped', () => {
      expect(
        invoiceListQuerySchema.parse({ clienteId: 'juan' }).clienteId,
      ).toBeNull()
    })

    it('drops only the invalid tipos and estados and keeps the valid ones', () => {
      const query = invoiceListQuerySchema.parse({
        type: ['31', '33', 'x'],
        status: ['en-proceso', 'anulado'],
      })
      expect(query.type).toEqual([31])
      expect(query.status).toEqual(['en-proceso'])
    })

    it('a filter given twice with different values keeps the first one', () => {
      const query = invoiceListQuerySchema.parse({
        page: ['2', '5'],
        from: ['2026-11-01', '2026-11-15'],
      })
      expect(query.page).toBe(2)
      expect(query.from).toBe('2026-11-01')
    })
  })
})

// A valid list item; each test changes only what it checks.
function item(overrides: Record<string, unknown> = {}) {
  return {
    id: INVOICE_ID,
    encf: 'E310000000001',
    type: 31,
    issueDate: '2026-12-04',
    buyerName: 'Ferretería El Clavo SRL',
    total: 7080,
    status: 'en-proceso',
    ...overrides,
  }
}

describe('invoiceListSchema', () => {
  it('carries one page of invoices, the filtered total and the total without filters (ADR 0158)', () => {
    const list = { items: [item()], total: 1, totalUnfiltered: 25 }
    expect(invoiceListSchema.parse(list)).toEqual(list)
  })

  it('an e-CF 32 sold without a client has no buyer name', () => {
    const list = {
      items: [item({ type: 32, encf: 'E320000000001', buyerName: null })],
      total: 1,
      totalUnfiltered: 1,
    }
    expect(invoiceListSchema.parse(list).items[0]?.buyerName).toBeNull()
  })

  it('accepts an empty page: no invoices at all, or none that match the filters', () => {
    expect(
      invoiceListSchema.safeParse({ items: [], total: 0, totalUnfiltered: 0 })
        .success,
    ).toBe(true)
    expect(
      invoiceListSchema.safeParse({ items: [], total: 0, totalUnfiltered: 25 })
        .success,
    ).toBe(true)
  })

  it('rejects a page with more than 10 invoices', () => {
    const items = Array.from({ length: INVOICES_PAGE_SIZE + 1 }, () => item())
    expect(
      invoiceListSchema.safeParse({ items, total: 11, totalUnfiltered: 11 })
        .success,
    ).toBe(false)
  })

  it('rejects an estado that is not one of the four DGII states', () => {
    expect(
      invoiceListSchema.safeParse({
        items: [item({ status: 'anulado' })],
        total: 1,
        totalUnfiltered: 1,
      }).success,
    ).toBe(false)
  })

  it('rejects a filtered total above the total without filters', () => {
    expect(
      invoiceListSchema.safeParse({
        items: [item()],
        total: 5,
        totalUnfiltered: 3,
      }).success,
    ).toBe(false)
  })
})
