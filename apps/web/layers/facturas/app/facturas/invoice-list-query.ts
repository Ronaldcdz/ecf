// The invoice list query as the page keeps it in the URL (listado S5, S7, S10). Plain functions, so Vitest
// tests them without Nuxt; `useFacturasList` connects them to the router.
import { INVOICES_PAGE_SIZE, invoiceListQuerySchema } from '@ecf/shared'
import type { InvoiceList, InvoiceListQuery } from '@ecf/shared'

/** Page 1 with no filters: every invoice, newest first (ADR 0163). */
export const NO_FILTERS: InvoiceListQuery = Object.freeze({
  page: 1,
  from: null,
  to: null,
  clienteId: null,
  type: [],
  status: [],
}) as InvoiceListQuery

// The date shortcuts of the fecha de emisión filter (ADR 0162). "Personalizado" is any other range.
export const DATE_SHORTCUTS = [
  { code: 'hoy', label: 'Hoy' },
  { code: 'esta-semana', label: 'Esta semana' },
  { code: 'este-mes', label: 'Este mes' },
  { code: 'mes-pasado', label: 'Mes pasado' },
] as const
export type DateShortcut = (typeof DATE_SHORTCUTS)[number]['code']

export interface DateRange {
  from: string
  to: string
}

// YYYY-MM-DD dates are handled as UTC days, so no time zone moves them. "Today" comes from the caller,
// already in Santo Domingo time (`todayInSantoDomingo`, ADR 0141).
const asDay = (date: string) => new Date(`${date}T00:00:00Z`)
const asText = (day: Date) => day.toISOString().slice(0, 10)

function addDays(date: string, days: number): string {
  const day = asDay(date)
  day.setUTCDate(day.getUTCDate() + days)
  return asText(day)
}

// Day 0 of a month is the last day of the month before.
function lastDayOfMonth(year: number, month: number): string {
  return asText(new Date(Date.UTC(year, month + 1, 0)))
}

/**
 * The range of a shortcut. Weeks go from Monday to Sunday and months from the 1st to the last day:
 * assumption of the ODD document (S7), as no invoice is ever dated after today.
 */
export function shortcutRange(
  shortcut: DateShortcut,
  today: string,
): DateRange {
  const day = asDay(today)
  const year = day.getUTCFullYear()
  const month = day.getUTCMonth()
  switch (shortcut) {
    case 'hoy':
      return { from: today, to: today }
    case 'esta-semana': {
      // getUTCDay: 0 is Sunday … 6 is Saturday; days back to Monday.
      const sinceMonday = (day.getUTCDay() + 6) % 7
      const monday = addDays(today, -sinceMonday)
      return { from: monday, to: addDays(monday, 6) }
    }
    case 'este-mes':
      return {
        from: asText(new Date(Date.UTC(year, month, 1))),
        to: lastDayOfMonth(year, month),
      }
    case 'mes-pasado':
      return {
        from: asText(new Date(Date.UTC(year, month - 1, 1))),
        to: lastDayOfMonth(year, month - 1),
      }
  }
}

/** The shortcut whose range is exactly `from`–`to` today, or null for "Personalizado" or no dates. */
export function shortcutOf(
  from: string | null,
  to: string | null,
  today: string,
): DateShortcut | null {
  if (from === null || to === null) return null
  const match = DATE_SHORTCUTS.find(({ code }) => {
    const range = shortcutRange(code, today)
    return range.from === from && range.to === to
  })
  return match?.code ?? null
}

type RouteQueryValue = string | null | undefined | (string | null)[]

/**
 * The list query of the route. Vue Router gives null for a parameter without value and inside lists;
 * those are dropped, and the shared schema ignores the rest of the invalid values (ADR 0166).
 */
export function listQueryFromRoute(
  routeQuery: Record<string, RouteQueryValue | unknown>,
): InvoiceListQuery {
  const clean: Record<string, string | string[]> = {}
  for (const key of Object.keys(NO_FILTERS)) {
    const value = routeQuery[key]
    if (typeof value === 'string') clean[key] = value
    else if (Array.isArray(value))
      clean[key] = value.filter((item) => typeof item === 'string')
  }
  return invoiceListQuerySchema.parse(clean)
}

/** The route query of a list query: only what differs from the defaults, so no filters is a clean URL. */
export function toRouteQuery(
  query: InvoiceListQuery,
): Record<string, string | string[]> {
  const route: Record<string, string | string[]> = {}
  if (query.page !== 1) route.page = String(query.page)
  if (query.from !== null) route.from = query.from
  if (query.to !== null) route.to = query.to
  if (query.clienteId !== null) route.clienteId = query.clienteId
  if (query.type.length > 0) route.type = query.type.map(String)
  if (query.status.length > 0) route.status = [...query.status]
  return route
}

export type FilterChange = Partial<Omit<InvoiceListQuery, 'page'>>

/** Filters apply at once and go back to page 1 (ADR 0167). */
export function applyFilters(
  query: InvoiceListQuery,
  change: FilterChange,
): InvoiceListQuery {
  return { ...query, ...change, page: 1 }
}

export function goToPage(
  query: InvoiceListQuery,
  page: number,
): InvoiceListQuery {
  return { ...query, page }
}

/** Any filter active: "Limpiar filtros" appears only then (ADR 0174). The page is not a filter. */
export function hasFilters(query: InvoiceListQuery): boolean {
  return (
    query.from !== null ||
    query.to !== null ||
    query.clienteId !== null ||
    query.type.length > 0 ||
    query.status.length > 0
  )
}

/** Pages of 10 from the filtered total (ADRs 0160, 0177). */
export function pageCount(list: InvoiceList): number {
  return Math.ceil(list.total / INVOICES_PAGE_SIZE)
}

/**
 * The URL asks for a page after the last one (an old link or a URL edited by hand): the page shows an
 * empty state with a link to page 1 (decision of T5).
 */
export function isPageOutOfRange(list: InvoiceList): boolean {
  return list.items.length === 0 && list.total > 0
}
