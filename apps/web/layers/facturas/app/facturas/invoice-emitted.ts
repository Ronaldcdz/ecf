// What the emitted invoice page shows around the sheet, and the errors of the form that emits it, as pure
// functions, so Vitest checks them. The sheet itself is `invoiceDocument`.
import { INCOME_TYPES, PAYMENT_TYPES } from '@ecf/shared'
import type { Invoice, ValidationErrors } from '@ecf/shared'
import type { FormError } from '@nuxt/ui'

export interface Fact {
  label: string
  value: string
}

/** "2026-12-04" → "04/12/2026", the date format of the design. */
export function dateText(isoDate: string): string {
  const [year, month, day] = isoDate.split('-')
  return `${day}/${month}/${year}`
}

function paymentText(invoice: Invoice): string {
  const label =
    PAYMENT_TYPES.find((p) => p.code === invoice.paymentType)?.label ?? ''
  return invoice.paymentDueDate
    ? `${label}, hasta el ${dateText(invoice.paymentDueDate)}`
    : label
}

/**
 * The line above the sheet (ADR 0214): what the invoice says and the sheet does not carry, the payment type
 * with its due date and the income type. Outside the sheet, so it is never printed.
 */
export function termsOf(invoice: Invoice): Fact[] {
  return [
    { label: 'Tipo de pago', value: paymentText(invoice) },
    {
      label: 'Tipo de ingreso',
      value:
        INCOME_TYPES.find((t) => t.code === invoice.incomeType)?.label ?? '',
    },
  ]
}

/** A 400 answer (`{ campo: [mensajes] }`, keyed by path) as errors `UForm` shows under each field. */
export function formErrorsFrom(errors: ValidationErrors): FormError[] {
  return Object.entries(errors).flatMap(([name, messages]) =>
    messages.map((message) => ({ name, message })),
  )
}
