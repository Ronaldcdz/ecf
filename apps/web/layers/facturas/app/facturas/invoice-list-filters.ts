// The texts of the filter bar (listado S1, S7–S9; ADRs 0174, 0175, 0178). Plain functions, so Vitest checks
// them without a browser; the filter components only render these values.
import { E_CF_TYPES, INVOICE_STATUSES } from '@ecf/shared'
import type {
  Cliente,
  ECfTypeCode,
  InvoiceListQuery,
  InvoiceStatus,
} from '@ecf/shared'
import { dateText } from './invoice-emitted'
import { DATE_SHORTCUTS, shortcutOf, shortcutRange } from './invoice-list-query'
import type { DateShortcut, FilterChange } from './invoice-list-query'

/** The options of the date menu: no dates, the four shortcuts and a custom range (ADRs 0162, 0175). */
export const DATE_OPTIONS = [
  { code: 'todas', label: 'Todas' },
  ...DATE_SHORTCUTS,
  { code: 'personalizado', label: 'Personalizado' },
] as const
export type DateOption = 'todas' | DateShortcut | 'personalizado'

/** The option the dates of the URL match today. */
export function dateOptionOf(
  from: string | null,
  to: string | null,
  today: string,
): DateOption {
  if (from === null && to === null) return 'todas'
  return shortcutOf(from, to, today) ?? 'personalizado'
}

/** The dates an option sets. "Personalizado" sets none: the calendar sets them when the range is complete. */
export function dateFilterChange(
  option: DateOption,
  today: string,
): FilterChange | null {
  if (option === 'todas') return { from: null, to: null }
  if (option === 'personalizado') return null
  return shortcutRange(option, today)
}

/** "Todas", a shortcut's name, or "Del 01/11/2026 al 15/11/2026" (ADR 0175). */
export function dateFilterText(
  from: string | null,
  to: string | null,
  today: string,
): string {
  const option = dateOptionOf(from, to, today)
  if (option !== 'personalizado')
    return DATE_OPTIONS.find((o) => o.code === option)!.label
  // A URL edited by hand may bring only one end; the server filters with that end alone.
  if (from !== null && to !== null)
    return `Del ${dateText(from)} al ${dateText(to)}`
  return from !== null ? `Desde ${dateText(from)}` : `Hasta ${dateText(to!)}`
}

/**
 * The chosen client's name. "Un cliente" covers the moment before the clients load and an id from an old
 * link that no client has: the list is still filtered, so "Todos" would be false.
 */
export function clienteFilterText(
  clienteId: string | null,
  clientes: Cliente[],
): string {
  if (clienteId === null) return 'Todos'
  return clientes.find((c) => c.id === clienteId)?.businessName ?? 'Un cliente'
}

// Several values: their names separated by comma, in the order of the menu (ADR 0174). Empty means all (S9).
function namesOf<T>(
  selected: readonly T[],
  options: readonly { code: T; label: string }[],
): string {
  if (selected.length === 0) return 'Todos'
  return options
    .filter((option) => selected.includes(option.code))
    .map((option) => option.label)
    .join(', ')
}

export function typeFilterText(types: readonly ECfTypeCode[]): string {
  return namesOf(types, E_CF_TYPES)
}

export function statusFilterText(statuses: readonly InvoiceStatus[]): string {
  return namesOf(statuses, INVOICE_STATUSES)
}

/** The number on the mobile "Filtros" button (ADR 0178): from and to are one filter, the fecha. */
export function activeFilterCount(query: InvoiceListQuery): number {
  return [
    query.from !== null || query.to !== null,
    query.clienteId !== null,
    query.type.length > 0,
    query.status.length > 0,
  ].filter(Boolean).length
}

/** The button that closes the mobile panel, with the filtered total the server already sent (ADR 0178). */
export function seeResultsText(total: number): string {
  return `Ver ${total} ${total === 1 ? 'factura' : 'facturas'}`
}
