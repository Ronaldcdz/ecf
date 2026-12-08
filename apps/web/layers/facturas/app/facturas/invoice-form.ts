// The logic of the "Nueva factura" form as pure functions (S1, S4, S8), so Vitest tests it without a
// browser. The page keeps the values and shows them. Same pattern as `servicio-form.ts`.
import {
  E_CF_TYPES,
  INCOME_TYPES,
  PAYMENT_METHODS,
  PAYMENT_TYPES,
} from '@ecf/shared'
import type {
  ECfTypeCode,
  IncomeTypeCode,
  PaymentMethodCode,
  PaymentTypeCode,
} from '@ecf/shared'

// The header the user is editing. The lines live apart, as typed text (`invoice-lines.ts`); the page joins
// both into the object `invoiceInputSchema` validates.
export interface InvoiceFormState {
  type: ECfTypeCode
  issueDate: string
  incomeType: IncomeTypeCode
  clienteId: string | null
  paymentType: PaymentTypeCode
  paymentMethod: PaymentMethodCode | null
  paymentDueDate: string | null
}

export interface FormItem<V> {
  label: string
  value: V
}

const PAYMENT_FREE = 3
const METHOD_GIFT_CERTIFICATES = 5

/** A new invoice header: e-CF 31 (ADR 0047), today (ADR 0140), income type 01 (ADR 0054), paid in cash. */
export function emptyInvoiceForm(today: string): InvoiceFormState {
  return {
    type: 31,
    issueDate: today,
    incomeType: 1,
    clienteId: null,
    paymentType: 1,
    paymentMethod: null,
    paymentDueDate: null,
  }
}

export function typeItems(): FormItem<ECfTypeCode>[] {
  return E_CF_TYPES.map((t) => ({ label: t.label, value: t.code }))
}

export function incomeTypeItems(): FormItem<IncomeTypeCode>[] {
  return INCOME_TYPES.map((t) => ({ label: t.label, value: t.code }))
}

/** "Las facturas por entrega gratuita (código 3), no son válidas para crédito fiscal" (Formato field 9, p. 8). */
export function paymentTypeOptions(
  type: ECfTypeCode,
): FormItem<PaymentTypeCode>[] {
  return PAYMENT_TYPES.filter(
    (p) => type === 32 || p.code !== PAYMENT_FREE,
  ).map((p) => ({
    label: p.label,
    value: p.code,
  }))
}

/** "Si la forma de pago corresponde al tipo 5 el e-CF debe ser tipo 32" (Formato field 12, p. 8). */
export function paymentMethodItems(
  type: ECfTypeCode,
): FormItem<PaymentMethodCode>[] {
  return PAYMENT_METHODS.filter(
    (m) => type === 32 || m.code !== METHOD_GIFT_CERTIFICATES,
  ).map((m) => ({
    label: m.label,
    value: m.code,
  }))
}

/**
 * The form after choosing another type. The data stays (ADR 0052); only a value the new type cannot take
 * changes, because its option disappears from the screen: Gratuito goes back to Contado and gift
 * certificates are cleared on 31. A new object is returned.
 */
export function withType(
  form: InvoiceFormState,
  type: ECfTypeCode,
): InvoiceFormState {
  if (type === 32) return { ...form, type }
  return {
    ...form,
    type,
    paymentType: form.paymentType === PAYMENT_FREE ? 1 : form.paymentType,
    paymentMethod:
      form.paymentMethod === METHOD_GIFT_CERTIFICATES
        ? null
        : form.paymentMethod,
  }
}

/** The client is always required on 31; on 32 only from RD$250,000.00 (ADR 0049). */
export function clienteSection(type: ECfTypeCode): {
  required: boolean
  help: string | null
} {
  return type === 31
    ? { required: true, help: null }
    : { required: false, help: 'Obligatorio en facturas desde RD$250,000.00.' }
}

/** The letters of the avatar: the first letter of the first two words, in capitals. */
export function clienteInitials(name: string): string {
  return name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((word) => word.charAt(0).toUpperCase())
    .join('')
}
