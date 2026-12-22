// The in-memory invoices behind the mock /api/facturas routes (crear-factura S11, S14; listado S4–S9, S14).
// Same shape as `servicios-store`: the rules live in plain functions, so Vitest tests them
// without starting the server; the route files only read the body and set the status.
import { randomUUID } from 'node:crypto'
import {
  formatEncf,
  fromCents,
  invoiceInputSchema,
  invoiceListQuerySchema,
  INVOICES_PAGE_SIZE,
  invoiceTotals,
  lineAmounts,
  todayInSantoDomingo,
  validationErrorsByPath,
} from '@ecf/shared'
import type {
  ECfTypeCode,
  ErrorMessage,
  Invoice,
  DgiiMessage,
  InvoiceData,
  InvoiceLine,
  InvoiceList,
  InvoiceListItem,
  InvoiceListQuery,
  InvoiceStatus,
  InvoiceStatusAnswer,
  ValidationErrors,
} from '@ecf/shared'
import { clientesStore } from './clientes-store'
import { facturasSeed } from './facturas-seed'
import type { FacturaSeed } from './facturas-seed'
import type { ClientesStore } from './clientes-store'
import { serviciosStore } from './servicios-store'
import type { ServiciosStore } from './servicios-store'

export type FacturasCreateResult =
  { status: 201; body: Invoice } | { status: 400; body: ValidationErrors }
export type FacturasGetResult =
  { status: 200; body: Invoice } | { status: 404; body: ErrorMessage }

export type FacturasListResult = { status: 200; body: InvoiceList }
export type FacturasStatusResult =
  | { status: 200; body: InvoiceStatusAnswer }
  | { status: 404; body: ErrorMessage }

/**
 * How long the mock takes to answer as the DGII would (ADR 0185). Counted from when the store saves
 * the invoice, so a sample one with an old date also waits.
 */
export const MOCK_DGII_ANSWER_MS = 5000

export interface FacturasStore {
  create(body: unknown): FacturasCreateResult
  get(id: string): FacturasGetResult
  /** The DGII's answer (ADR 0190); asking is what resolves an "en proceso" invoice in the mock. */
  statusOf(id: string): FacturasStatusResult
  /** `query` is the URL query as the route reads it; invalid values are ignored (ADR 0166). */
  list(query: unknown): FacturasListResult
}

export interface FacturasStoreDeps {
  clientes: Pick<ClientesStore, 'list'>
  servicios: Pick<ServiciosStore, 'create'>
  /** YYYY-MM-DD: the day the DGII authorized the mock's e-NCF range. */
  sequenceAuthorizedOn: string
  /** The sample invoices the store starts with (S14); none by default. */
  seed?: readonly FacturaSeed[]
}

// "Estará vigente desde la fecha de autorización hasta el 31 de diciembre del año siguiente"
// (informe-tecnico-e-cf-v1.0.pdf §7; ADR 0055).
function sequenceExpiryOf(authorizedOn: string): string {
  return `${Number(authorizedOn.slice(0, 4)) + 1}-12-31`
}

// Pesos for the answer; the math stays in cents (ADR 0139).
function linesWithAmounts(lines: InvoiceData['lines']): InvoiceLine[] {
  return lines.map(({ saveToCatalog: _flag, ...line }) => {
    const { discountCents, amountCents } = lineAmounts(line)
    return {
      ...line,
      discountAmount: fromCents(discountCents),
      amount: fromCents(amountCents),
    }
  })
}

function totalsOf(lines: InvoiceData['lines']): Invoice['totals'] {
  const t = invoiceTotals(lines)
  const byRate = (r: Record<1 | 2 | 3, number>) => ({
    1: fromCents(r[1]),
    2: fromCents(r[2]),
    3: fromCents(r[3]),
  })
  return {
    taxedByRate: byRate(t.taxedByRate),
    exempt: fromCents(t.exemptCents),
    taxedTotal: fromCents(t.taxedTotalCents),
    itbisByRate: byRate(t.itbisByRate),
    itbisTotal: fromCents(t.itbisTotalCents),
    total: fromCents(t.totalCents),
  }
}

const notFound = () => ({
  status: 404 as const,
  body: { message: 'No existe esa factura.' },
})

// structuredClone copies the nested lines and totals too: the store never shares an object with a caller.
const copy = (invoice: Invoice): Invoice => structuredClone(invoice)

// What the table and the cards show of an invoice (ADR 0179).
function toListItem(invoice: Invoice): InvoiceListItem {
  return {
    id: invoice.id,
    encf: invoice.encf,
    type: invoice.type,
    issueDate: invoice.issueDate,
    buyerName: invoice.buyer?.businessName ?? null,
    total: invoice.totals.total,
    status: invoice.status,
  }
}

function matches(invoice: Invoice, query: InvoiceListQuery): boolean {
  // YYYY-MM-DD dates compare correctly as text; both ends are inclusive.
  if (query.from !== null && invoice.issueDate < query.from) return false
  if (query.to !== null && invoice.issueDate > query.to) return false
  if (query.clienteId !== null && invoice.buyer?.id !== query.clienteId)
    return false
  // An empty list means every type or estado (ADR 0165).
  if (query.type.length > 0 && !query.type.includes(invoice.type)) return false
  if (query.status.length > 0 && !query.status.includes(invoice.status))
    return false
  return true
}

export function createFacturasStore(deps: FacturasStoreDeps): FacturasStore {
  const invoices = new Map<string, Invoice>()
  const emittedAt = new Map<string, number>()
  // The last number used of each type. A number is taken only when the invoice is saved,
  // so a rejected invoice leaves no gap (S14).
  const lastSequence: Record<ECfTypeCode, number> = { 31: 0, 32: 0 }
  const sequenceExpiresOn = sequenceExpiryOf(deps.sequenceAuthorizedOn)

  type CreateResult = FacturasCreateResult

  // Validates the body and, when it is valid, saves the invoice with the given estado.
  // Only the seed gives an id (ADR 0215); a typed invoice gets a random one.
  function emit(
    body: unknown,
    status: InvoiceStatus,
    messages: DgiiMessage[] = [],
    id: string = randomUUID(),
  ): CreateResult {
    // Not an object: read it as an object with every field missing, so the 400 names the fields.
    const isObject =
      typeof body === 'object' && body !== null && !Array.isArray(body)
    const parsed = invoiceInputSchema.safeParse(isObject ? body : {})
    if (!parsed.success)
      return { status: 400, body: validationErrorsByPath(parsed.error) }
    const data = parsed.data

    const cliente =
      data.clienteId === null
        ? null
        : deps.clientes.list().body.find((c) => c.id === data.clienteId)
    if (cliente === undefined)
      return {
        status: 400,
        body: { clienteId: ['Ese cliente ya no existe.'] },
      }

    // Every check is done: from here nothing fails, so services and invoice are saved together,
    // as one transaction would do in the real API (ADR 0144).
    const lines = data.lines.map((line) => {
      if (!line.saveToCatalog) return line
      const { name, itemType, unitPrice, itbisRate, unitOfMeasure } = line
      const saved = deps.servicios.create({
        name,
        itemType,
        unitPrice,
        itbisRate,
        unitOfMeasure,
      })
      // The line already passed the same service rules, so this cannot happen.
      if (saved.status !== 201)
        throw new Error(
          'A line that passed the invoice schema was rejected as a service.',
        )
      return { ...line, serviceId: saved.body.id }
    })

    lastSequence[data.type] += 1
    const invoice: Invoice = {
      id,
      encf: formatEncf(data.type, lastSequence[data.type]),
      type: data.type,
      issueDate: data.issueDate,
      incomeType: data.incomeType,
      buyer: cliente && {
        id: cliente.id,
        documentType: cliente.documentType,
        documentNumber: cliente.documentNumber,
        businessName: cliente.businessName,
      },
      paymentType: data.paymentType,
      paymentMethod: data.paymentMethod,
      paymentDueDate: data.paymentDueDate,
      sequenceExpiresOn: data.type === 31 ? sequenceExpiresOn : null,
      status,
      messages,
      // `true` is assumed for every mock invoice: its number is taken.
      sequenceUsed: true,
      lines: linesWithAmounts(lines),
      totals: totalsOf(lines),
    }
    invoices.set(invoice.id, invoice)
    emittedAt.set(invoice.id, Date.now())
    return { status: 201, body: copy(invoice) }
  }

  // The seed goes through the same rules as a typed invoice. Oldest first, so the e-NCF numbers grow
  // with the date; sort keeps the given order for the same day.
  const seed = [...(deps.seed ?? [])].sort((a, b) =>
    a.input.issueDate < b.input.issueDate
      ? -1
      : a.input.issueDate > b.input.issueDate
        ? 1
        : 0,
  )
  for (const { id, input, status, messages } of seed) {
    const result = emit(input, status, messages, id)
    if (result.status !== 201)
      throw new Error(`Invalid sample invoice: ${JSON.stringify(result.body)}`)
  }

  return {
    // A new e-CF waits for the DGII's answer (ADR 0172).
    create: (body) => emit(body, 'en-proceso'),

    list(rawQuery) {
      const isObject =
        typeof rawQuery === 'object' &&
        rawQuery !== null &&
        !Array.isArray(rawQuery)
      const query = invoiceListQuerySchema.parse(isObject ? rawQuery : {})
      // A Map keeps insertion order: reversed, the invoice emitted last comes first on the same day.
      // sort is stable, so that order survives sorting by date, newest first (ADR 0163).
      const matching = [...invoices.values()]
        .reverse()
        .filter((invoice) => matches(invoice, query))
        .sort((a, b) =>
          a.issueDate > b.issueDate ? -1 : a.issueDate < b.issueDate ? 1 : 0,
        )
      const start = (query.page - 1) * INVOICES_PAGE_SIZE
      return {
        status: 200,
        body: {
          items: matching
            .slice(start, start + INVOICES_PAGE_SIZE)
            .map(toListItem),
          total: matching.length,
          totalUnfiltered: invoices.size,
        },
      }
    },

    get(id) {
      const invoice = invoices.get(id)
      if (!invoice) return notFound()
      return { status: 200, body: copy(invoice) }
    },

    statusOf(id) {
      const invoice = invoices.get(id)
      if (!invoice) return notFound()
      // The mock's DGII always accepts (ADR 0185).
      const waited = Date.now() - emittedAt.get(id)!
      if (invoice.status === 'en-proceso' && waited >= MOCK_DGII_ANSWER_MS)
        invoice.status = 'aceptado'
      const { status, messages, sequenceUsed } = copy(invoice)
      return { status: 200, body: { status, messages, sequenceUsed } }
    },
  }
}

// The one store the routes share while the dev server runs. It starts with the 25 sample invoices
// dated relative to the day the server starts, and its e-NCF range counts as authorized that day.
export const facturasStore = createFacturasStore({
  clientes: clientesStore,
  servicios: serviciosStore,
  sequenceAuthorizedOn: todayInSantoDomingo(),
  seed: facturasSeed(todayInSantoDomingo()),
})
