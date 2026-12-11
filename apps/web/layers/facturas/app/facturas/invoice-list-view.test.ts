/**
 * What the invoice list shows (listado S5, S6, S11–S13). Plain functions, so each text and state of the
 * approved design is checked without a browser.
 */
import { describe, expect, it } from 'vitest'
import { INVOICE_STATUSES } from '@ecf/shared'
import type { InvoiceList, InvoiceListItem } from '@ecf/shared'
import {
  buyerText,
  countText,
  listView,
  rangeText,
  statusBadge,
  totalText,
} from './invoice-list-view'

const ITEM: InvoiceListItem = {
  id: '5b7e9c1d-2a3f-4e6b-8c0d-9e1f2a3b4c5d',
  encf: 'E310000000001',
  type: 31,
  issueDate: '2026-12-04',
  buyerName: 'Ferretería El Progreso SRL',
  total: 45430,
  status: 'aceptado',
}

const list = (overrides: Partial<InvoiceList>): InvoiceList => ({
  items: [ITEM],
  total: 1,
  totalUnfiltered: 25,
  ...overrides,
})

describe('listView: the one state the page shows (S13)', () => {
  it('shows the skeleton before and during a load, even with the previous list in memory', () => {
    expect(listView('idle', null)).toBe('loading')
    expect(listView('loading', null)).toBe('loading')
    expect(listView('loading', list({}))).toBe('loading')
  })

  it('shows the error over any previous list', () => {
    expect(listView('error', list({}))).toBe('error')
  })

  it('shows the list when the page has invoices', () => {
    expect(listView('success', list({}))).toBe('list')
  })

  it('no invoices at all is "empty", also with filters on (ADR 0171)', () => {
    expect(
      listView('success', list({ items: [], total: 0, totalUnfiltered: 0 })),
    ).toBe('empty')
  })

  it('invoices exist but none matches the filters is "no-results" (ADR 0171)', () => {
    expect(listView('success', list({ items: [], total: 0 }))).toBe(
      'no-results',
    )
  })

  it('a page after the last one is "out-of-range" (ADR 0180)', () => {
    expect(listView('success', list({ items: [], total: 12 }))).toBe(
      'out-of-range',
    )
  })
})

describe('texts', () => {
  it('counts the invoices that match, in singular and plural', () => {
    expect(countText(25)).toBe('25 facturas')
    expect(countText(1)).toBe('1 factura')
  })

  it('says which invoices of the total are on screen (ADR 0177)', () => {
    expect(rangeText(1, 25)).toBe('Mostrando 1–10 de 25')
    expect(rangeText(2, 25)).toBe('Mostrando 11–20 de 25')
    // The last page is not full.
    expect(rangeText(3, 25)).toBe('Mostrando 21–25 de 25')
  })

  it('writes the total in pesos with two decimals', () => {
    expect(totalText(45430)).toBe('RD$45,430.00')
    expect(totalText(0)).toBe('RD$0.00')
  })

  it('an invoice without a client goes to "Consumidor final" (ADR 0049)', () => {
    expect(buyerText(ITEM)).toBe('Ferretería El Progreso SRL')
    expect(buyerText({ ...ITEM, buyerName: null })).toBe('Consumidor final')
  })
})

describe('statusBadge (ADR 0176)', () => {
  it('gives each DGII estado its short text and its semantic color', () => {
    expect(INVOICE_STATUSES.map(({ code }) => statusBadge(code))).toEqual([
      { label: 'Aceptado', color: 'success' },
      { label: 'Aceptado condicional', color: 'warning' },
      { label: 'Rechazado', color: 'error' },
      { label: 'En proceso', color: 'info' },
    ])
  })
})
