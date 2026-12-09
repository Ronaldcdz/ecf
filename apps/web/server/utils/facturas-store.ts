// The in-memory invoices behind the mock /api/facturas routes (S11, S14).
// Same shape as `servicios-store`: the rules live in plain functions, so Vitest tests them
// without starting the server; the route files only read the body and set the status.
import { randomUUID } from 'node:crypto'
import {
  formatEncf,
  fromCents,
  invoiceInputSchema,
  invoiceTotals,
  lineAmounts,
  todayInSantoDomingo,
  validationErrorsByPath,
} from '@ecf/shared'
import type {
  ECfTypeCode,
  ErrorMessage,
  Invoice,
  InvoiceData,
  InvoiceLine,
  ValidationErrors,
} from '@ecf/shared'
import { clientesStore } from './clientes-store'
import type { ClientesStore } from './clientes-store'
import { serviciosStore } from './servicios-store'
import type { ServiciosStore } from './servicios-store'

export type FacturasCreateResult =
  { status: 201; body: Invoice } | { status: 400; body: ValidationErrors }
export type FacturasGetResult =
  { status: 200; body: Invoice } | { status: 404; body: ErrorMessage }

export interface FacturasStore {
  create(body: unknown): FacturasCreateResult
  get(id: string): FacturasGetResult
}

export interface FacturasStoreDeps {
  clientes: Pick<ClientesStore, 'list'>
  servicios: Pick<ServiciosStore, 'create'>
  /** YYYY-MM-DD: the day the DGII authorized the mock's e-NCF range. */
  sequenceAuthorizedOn: string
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

// structuredClone copies the nested lines and totals too: the store never shares an object with a caller.
const copy = (invoice: Invoice): Invoice => structuredClone(invoice)

export function createFacturasStore(deps: FacturasStoreDeps): FacturasStore {
  const invoices = new Map<string, Invoice>()
  // The last number used of each type. A number is taken only when the invoice is saved,
  // so a rejected invoice leaves no gap (S14).
  const lastSequence: Record<ECfTypeCode, number> = { 31: 0, 32: 0 }
  const sequenceExpiresOn = sequenceExpiryOf(deps.sequenceAuthorizedOn)

  return {
    create(body) {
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
        const { name, itemType, unitPrice, itbisRate } = line
        const saved = deps.servicios.create({
          name,
          itemType,
          unitPrice,
          itbisRate,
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
        id: randomUUID(),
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
        // A new e-CF waits for the DGII's answer (ADR 0172).
        status: 'en-proceso',
        lines: linesWithAmounts(lines),
        totals: totalsOf(lines),
      }
      invoices.set(invoice.id, invoice)
      return { status: 201, body: copy(invoice) }
    },

    get(id) {
      const invoice = invoices.get(id)
      if (!invoice)
        return { status: 404, body: { message: 'No existe esa factura.' } }
      return { status: 200, body: copy(invoice) }
    },
  }
}

// The one store the routes share while the dev server runs. It starts empty, and its e-NCF range
// counts as authorized on the day the server starts.
export const facturasStore = createFacturasStore({
  clientes: clientesStore,
  servicios: serviciosStore,
  sequenceAuthorizedOn: todayInSantoDomingo(),
})
