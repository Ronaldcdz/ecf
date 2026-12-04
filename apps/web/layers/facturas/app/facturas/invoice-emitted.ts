// The emitted invoice page as pure functions (S5), so Vitest checks what each block of the approved design
// shows. The page only renders these values.
import {
  E_CF_TYPES,
  INCOME_TYPES,
  itbisRateOf,
  PAYMENT_TYPES,
  toCents,
} from '@ecf/shared'
import type { ECfTypeCode, Invoice, ValidationErrors } from '@ecf/shared'
import type { FormError } from '@nuxt/ui'
import { moneyText, summaryRows } from './invoice-lines'

export interface Fact {
  label: string
  value: string
}

const QUANTITY = new Intl.NumberFormat('en-US', { maximumFractionDigits: 2 })

/** "2026-12-04" → "04/12/2026", the date format of the design. */
export function dateText(isoDate: string): string {
  const [year, month, day] = isoDate.split('-')
  return `${day}/${month}/${year}`
}

export function typeLabel(type: ECfTypeCode): string {
  return E_CF_TYPES.find((t) => t.code === type)?.label ?? String(type)
}

function paymentText(invoice: Invoice): string {
  const label =
    PAYMENT_TYPES.find((p) => p.code === invoice.paymentType)?.label ?? ''
  return invoice.paymentDueDate
    ? `${label}, hasta el ${dateText(invoice.paymentDueDate)}`
    : label
}

/**
 * "Datos del comprobante". `documentText` is the buyer's document with its mask ("RNC 1-01-12345-6"); the
 * page builds it with `useDocumentMask` of the clientes layer. A 32 with no buyer goes to "Consumidor final"
 * (ADR 0049), and only a 31 carries the sequence expiry (Formato p. 5; ADR 0055).
 */
export function factsOf(invoice: Invoice, documentText: string): Fact[] {
  const facts: Fact[] = [
    { label: 'Fecha de emisión', value: dateText(invoice.issueDate) },
    {
      label: 'Cliente',
      value: invoice.buyer?.businessName ?? 'Consumidor final',
    },
    { label: 'RNC o cédula', value: invoice.buyer ? documentText : '—' },
    {
      label: 'Tipo de ingreso',
      value:
        INCOME_TYPES.find((t) => t.code === invoice.incomeType)?.label ?? '',
    },
    { label: 'Tipo de pago', value: paymentText(invoice) },
  ]
  if (invoice.sequenceExpiresOn) {
    facts.push({
      label: 'Vence la secuencia',
      value: dateText(invoice.sequenceExpiresOn),
    })
  }
  return facts
}

export function emittedLineRows(invoice: Invoice) {
  return invoice.lines.map((line, index) => ({
    key: String(index),
    name: line.name,
    quantity: QUANTITY.format(line.quantity),
    price: moneyText(line.unitPrice),
    rate: itbisRateOf(line.itbisRate).label,
    amount: moneyText(line.amount),
  }))
}

/** The totals the API computed (in pesos), shown with the same rows as the form's "Resumen". */
export function emittedSummary(invoice: Invoice) {
  const { totals } = invoice
  const rows = summaryRows({
    taxedByRate: {
      1: toCents(totals.taxedByRate[1]),
      2: toCents(totals.taxedByRate[2]),
      3: toCents(totals.taxedByRate[3]),
    },
    exemptCents: toCents(totals.exempt),
    taxedTotalCents: toCents(totals.taxedTotal),
    itbisByRate: {
      1: toCents(totals.itbisByRate[1]),
      2: toCents(totals.itbisByRate[2]),
      3: toCents(totals.itbisByRate[3]),
    },
    itbisTotalCents: toCents(totals.itbisTotal),
    totalCents: toCents(totals.total),
  })
  return { rows, total: moneyText(totals.total) }
}

/** A 400 answer (`{ campo: [mensajes] }`, keyed by path) as errors `UForm` shows under each field. */
export function formErrorsFrom(errors: ValidationErrors): FormError[] {
  return Object.entries(errors).flatMap(([name, messages]) =>
    messages.map((message) => ({ name, message })),
  )
}
