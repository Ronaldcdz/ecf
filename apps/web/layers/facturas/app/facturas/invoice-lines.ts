// The logic of the lines editor and the totals panel as pure functions (S1, S2, S4, S9–S11), so Vitest
// tests it without a browser. The editor keeps what the user typed as text ("4,000.00"); these functions
// turn it into the numbers the schema and the totals need.
import {
  fromCents,
  INVOICE_LINE_GROSS_MAX_CENTS,
  ITBIS_RATES,
  itbisRateOf,
  lineAmounts,
} from '@ecf/shared'
import type {
  ECfTypeCode,
  InvoiceInput,
  InvoiceTotals,
  ItbisRateCode,
  ItemType,
  PaymentMethodCode,
  Servicio,
  TaxedRateCode,
} from '@ecf/shared'
import { paymentMethodItems } from './invoice-form'
import type { FormItem } from './invoice-form'

export type DiscountType = 'percent' | 'amount'

/** One row of the editor, as the user typed it. `key` only identifies the row for Vue. */
export interface LineForm {
  key: string
  serviceId: string | null
  name: string
  itemType: ItemType
  quantityText: string
  priceText: string
  itbisRate: ItbisRateCode | undefined
  /** Tabla IV code copied from the catalog service; null for a line typed by hand (ADR 0210). */
  unitOfMeasure: number | null
  discountType: DiscountType
  discountText: string
  saveToCatalog: boolean
}

type InvoiceLineInputValue = InvoiceInput['lines'][number]

const MONEY = new Intl.NumberFormat('en-US', {
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
})
const NO_AMOUNT = '—'

/** Money as the design writes it: "42,350.00". */
export function moneyText(pesos: number): string {
  return MONEY.format(pesos)
}

// Digits with an optional sign and decimal point, once the commas are gone (same rule as the service price).
const NUMBER_TEXT = /^-?(\d+\.?\d*|\.\d+)$/

/** A number field: undefined when empty, NaN when it is not a number, so the schema shows its message. */
export function numberFromText(text: string): number | undefined {
  const plain = text.trim().replaceAll(',', '')
  if (plain === '') return undefined
  return NUMBER_TEXT.test(plain) ? Number(plain) : Number.NaN
}

/** "Agregar línea": a line typed by hand, "Servicio" by default (ADR 0152), quantity 1. */
export function emptyLine(key: string): LineForm {
  return {
    key,
    serviceId: null,
    name: '',
    itemType: 'servicio',
    quantityText: '1',
    priceText: '',
    itbisRate: undefined,
    unitOfMeasure: null,
    discountType: 'percent',
    discountText: '',
    saveToCatalog: false,
  }
}

/**
 * The fields a catalog service fills (ADR 0048). The copy can still be edited in this invoice (ADR 0156), and a
 * catalog line cannot be saved in the catalog again (ADR 0144). Returned as a patch, so the editor applies it to
 * the latest row and a change that arrives right after (the name typed by the menu) does not undo it.
 */
export function fieldsFromServicio(servicio: Servicio): Partial<LineForm> {
  return {
    serviceId: servicio.id,
    name: servicio.name,
    itemType: servicio.itemType,
    priceText: moneyText(servicio.unitPrice),
    itbisRate: servicio.itbisRate,
    unitOfMeasure: servicio.unitOfMeasure,
    saveToCatalog: false,
  }
}

/** Choosing a catalog service: the line with the service's fields; quantity and discount stay. */
export function lineFromServicio(line: LineForm, servicio: Servicio): LineForm {
  return { ...line, ...fieldsFromServicio(servicio) }
}

/** Turning "Aplicar descuentos" off erases every discount (ADR 0155). */
export function linesWithoutDiscounts(lines: readonly LineForm[]): LineForm[] {
  return lines.map((line) => ({
    ...line,
    discountType: 'percent',
    discountText: '',
  }))
}

function discountOf(
  line: LineForm,
  discountsOn: boolean,
): InvoiceLineInputValue['discount'] {
  const value = numberFromText(line.discountText)
  if (!discountsOn || value === undefined) return null
  return { type: line.discountType, value }
}

/**
 * The lines as `invoiceInputSchema` reads them. An empty field goes as undefined and a field that is not a
 * number as NaN, so the schema shows its message under that field instead of the form guessing a value.
 */
export function toInvoiceLines(
  lines: readonly LineForm[],
  discountsOn: boolean,
) {
  return lines.map((line) => ({
    serviceId: line.serviceId,
    name: line.name,
    itemType: line.itemType,
    unitPrice: numberFromText(line.priceText),
    quantity: numberFromText(line.quantityText),
    itbisRate: line.itbisRate,
    unitOfMeasure: line.unitOfMeasure,
    discount: discountOf(line, discountsOn),
    saveToCatalog: line.serviceId === null && line.saveToCatalog,
  }))
}

/** The amounts of a row in cents, or null while its numbers are not valid or pass the line maximum (ADR 0151). */
function amountsOf(line: LineForm, discountsOn: boolean) {
  const unitPrice = numberFromText(line.priceText)
  const quantity = numberFromText(line.quantityText)
  if (
    unitPrice === undefined ||
    quantity === undefined ||
    !(unitPrice >= 0) ||
    !(quantity > 0)
  )
    return null
  const discount = discountOf(line, discountsOn)
  if (discount && !(discount.value >= 0)) return null
  try {
    const amounts = lineAmounts({
      unitPrice,
      quantity,
      itbisRate: line.itbisRate ?? 4,
      discount,
    })
    if (
      amounts.grossCents > INVOICE_LINE_GROSS_MAX_CENTS ||
      amounts.amountCents < 0
    )
      return null
    return amounts
  } catch {
    // lineAmounts refuses a product it cannot hold exactly; the row just shows no amount.
    return null
  }
}

/** <MontoItem> of a row: price × quantity − discount (Formato p. 44), or "—". */
export function lineAmountText(line: LineForm, discountsOn: boolean): string {
  const amounts = amountsOf(line, discountsOn)
  return amounts ? moneyText(fromCents(amounts.amountCents)) : NO_AMOUNT
}

/** <DescuentoMonto> of a row in pesos (Formato p. 40), shown under the discount field. */
export function discountAmountText(
  line: LineForm,
  discountsOn: boolean,
): string {
  const amounts = amountsOf(line, discountsOn)
  return amounts && amounts.discountCents > 0
    ? moneyText(fromCents(amounts.discountCents))
    : ''
}

/** The rows that count in the totals panel: only rows whose numbers are valid and that have a rate. */
export function countedLines(lines: readonly LineForm[], discountsOn: boolean) {
  return lines.flatMap((line) => {
    if (line.itbisRate === undefined || amountsOf(line, discountsOn) === null)
      return []
    return [
      {
        unitPrice: numberFromText(line.priceText) ?? 0,
        quantity: numberFromText(line.quantityText) ?? 0,
        itbisRate: line.itbisRate,
        discount: discountOf(line, discountsOn),
      },
    ]
  })
}

const TAXED_RATES: readonly TaxedRateCode[] = [1, 2, 3]

/** The totals panel: taxed amount and ITBIS of each rate used, then the exempt amount (Formato p. 21). */
export function summaryRows(
  totals: InvoiceTotals,
): { label: string; value: string }[] {
  const rows: { label: string; value: string }[] = []
  for (const rate of TAXED_RATES) {
    if (totals.taxedByRate[rate] === 0) continue
    const { label, percent } = itbisRateOf(rate)
    rows.push({
      label: `Gravado ${label}`,
      value: moneyText(fromCents(totals.taxedByRate[rate])),
    })
    if (percent > 0)
      rows.push({
        label: `ITBIS ${label}`,
        value: moneyText(fromCents(totals.itbisByRate[rate])),
      })
  }
  if (totals.exemptCents > 0)
    rows.push({
      label: 'Exento',
      value: moneyText(fromCents(totals.exemptCents)),
    })
  return rows
}

export function rateItems(): FormItem<ItbisRateCode>[] {
  return ITBIS_RATES.map((rate) => ({ label: rate.label, value: rate.code }))
}

/**
 * The payment method select (ADR 0050): "Sin especificar" is 0 in the list and sends null. Looking the value up
 * in the list of the type gives a PaymentMethodCode with no cast, and drops a code the type does not allow.
 */
export function paymentMethodFromSelect(
  value: number,
  type: ECfTypeCode,
): PaymentMethodCode | null {
  return paymentMethodItems(type).find((m) => m.value === value)?.value ?? null
}
