// What the invoice list shows, as plain functions (listado S5, S6, S11–S13), so Vitest checks the states and
// the texts of the approved design without a browser. The page and its components only render these values.
import { INVOICE_STATUSES, INVOICES_PAGE_SIZE } from '@ecf/shared'
import type { InvoiceList, InvoiceListItem, InvoiceStatus } from '@ecf/shared'
import type { FacturasListStatus } from './create-facturas-list'
import { moneyText } from './invoice-lines'
import { isPageOutOfRange } from './invoice-list-query'

/**
 * - `empty`: there are no invoices at all (ADR 0171).
 * - `no-results`: there are invoices, but none matches the filters (ADR 0171).
 * - `out-of-range`: the URL asks for a page after the last one (ADR 0180).
 */
export type ListView =
  'loading' | 'error' | 'empty' | 'no-results' | 'out-of-range' | 'list'

/** The one state the page shows (S13). A single value, so two states can never appear together. */
export function listView(
  status: FacturasListStatus,
  list: InvoiceList | null,
): ListView {
  if (status === 'error') return 'error'
  // "idle" is the moment before the first request: a skeleton, not an empty list.
  if (status !== 'success' || list === null) return 'loading'
  if (list.totalUnfiltered === 0) return 'empty'
  if (list.total === 0) return 'no-results'
  if (isPageOutOfRange(list)) return 'out-of-range'
  return 'list'
}

/** "25 facturas": the invoices that match the filters, in every page. */
export function countText(total: number): string {
  return `${total} ${total === 1 ? 'factura' : 'facturas'}`
}

/** "Mostrando 11–20 de 25" (ADR 0177). */
export function rangeText(page: number, total: number): string {
  const first = (page - 1) * INVOICES_PAGE_SIZE + 1
  const last = Math.min(page * INVOICES_PAGE_SIZE, total)
  return `Mostrando ${first}–${last} de ${total}`
}

/** "RD$45,430.00", as the design writes it in the table and the cards. */
export function totalText(total: number): string {
  return `RD$${moneyText(total)}`
}

/** A 32 with no buyer goes to "Consumidor final" (ADR 0049), as on the emitted invoice page. */
export function buyerText(item: InvoiceListItem): string {
  return item.buyerName ?? 'Consumidor final'
}

// The semantic color of each estado (ADR 0176). `Record` makes TypeScript ask for a color if an estado is added.
const STATUS_COLORS = {
  aceptado: 'success',
  'aceptado-condicional': 'warning',
  rechazado: 'error',
  'en-proceso': 'info',
} as const satisfies Record<InvoiceStatus, string>

export function statusBadge(status: InvoiceStatus) {
  return {
    label: INVOICE_STATUSES.find((s) => s.code === status)?.label ?? status,
    color: STATUS_COLORS[status],
  }
}
