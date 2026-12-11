import { z } from 'zod'
import { INVOICE_STATUS_CODES } from './estado'

/** 10 invoices per page, fixed (ADR 0160). */
export const INVOICES_PAGE_SIZE = 10

const E_CF_TYPE_CODES = [31, 32] as const

// In a URL query every value is text, and a repeated parameter (`?type=31&type=32`) arrives as a list.
const queryValue = z.union([z.string(), z.array(z.string())]).optional()

const asList = (value: string | string[] | undefined): string[] =>
  value === undefined ? [] : Array.isArray(value) ? value : [value]

/**
 * One value from the query, read by `schema`. When the parameter is repeated, the first value counts.
 * An invalid value becomes null instead of an error: a URL edited by hand still works (ADR 0166).
 */
function single<T>(schema: z.ZodType<T>) {
  return queryValue.transform((value): T | null => {
    const parsed = schema.safeParse(asList(value)[0])
    return parsed.success ? parsed.data : null
  })
}

/** Several values from the query (ADR 0165): keeps the valid ones, once each, in the order given. */
function many<T>(schema: z.ZodType<T>) {
  return queryValue.transform((value): T[] => {
    const valid = asList(value).flatMap((item) => {
      const parsed = schema.safeParse(item)
      return parsed.success ? [parsed.data] : []
    })
    return [...new Set(valid)]
  })
}

/**
 * The query of `GET /api/facturas` (ADR 0158), the same one the page keeps in its URL (ADR 0166).
 * Without filters it means every invoice (ADR 0163); empty `type` and `status` mean all (ADR 0165).
 * The date shortcuts are turned into `from`–`to` before they reach the query (ADR 0162).
 */
export const invoiceListQuerySchema = z.object({
  page: single(z.coerce.number().int().min(1)).transform((page) => page ?? 1),
  /** Fecha de emisión from this day, inclusive. */
  from: single(z.iso.date()),
  /** Fecha de emisión up to this day, inclusive. */
  to: single(z.iso.date()),
  clienteId: single(z.uuid()),
  type: many(z.coerce.number().pipe(z.literal(E_CF_TYPE_CODES))),
  status: many(z.enum(INVOICE_STATUS_CODES)),
})

export type InvoiceListQueryInput = z.input<typeof invoiceListQuerySchema>
export type InvoiceListQuery = z.output<typeof invoiceListQuerySchema>

/**
 * One invoice in the list: only what the table and the cards show (S11, S12), plus the id to open it.
 * The full invoice comes from `GET /api/facturas/:id`.
 */
export const invoiceListItemSchema = z.object({
  id: z.uuid(),
  encf: z.string().regex(/^E3[12]\d{10}$/),
  type: z.literal(E_CF_TYPE_CODES),
  issueDate: z.iso.date(),
  /** The buyer's razón social when the invoice was emitted; null for an e-CF 32 without a client. */
  buyerName: z.string().min(1).nullable(),
  /** Total in pesos. */
  total: z.number().min(0),
  status: z.enum(INVOICE_STATUS_CODES),
})

const count = z.number().int().min(0)

/** The answer of `GET /api/facturas`: one page, the filtered total and the total without filters (ADR 0158). */
export const invoiceListSchema = z
  .object({
    items: z.array(invoiceListItemSchema).max(INVOICES_PAGE_SIZE),
    /** Invoices that match the filters, in every page: the pagination is computed from it (ADR 0177). */
    total: count,
    /** Every invoice: 0 means "Aún no tienes facturas", not "no results" (S13). */
    totalUnfiltered: count,
  })
  .refine((list) => list.total <= list.totalUnfiltered, {
    path: ['total'],
    message: 'The filtered total cannot exceed the total without filters.',
  })

export type InvoiceListItem = z.output<typeof invoiceListItemSchema>
export type InvoiceList = z.output<typeof invoiceListSchema>
