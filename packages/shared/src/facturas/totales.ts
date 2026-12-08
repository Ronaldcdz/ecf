import { itbisRateOf } from '../servicios/servicio'
import type { ItbisRateCode } from '../servicios/servicio'

// Invoice totals as pure functions, shared by the form and the API (ADR 0138).
// Money is handled as whole cents and quantities as whole hundredths (ADRs 0139, 0142), so sums are exact
// and rounding happens only where the DGII defines an amount. Products of cents, hundredths and percents
// can pass Number.MAX_SAFE_INTEGER, so they are computed as BigInt and turned back into numbers at the end.

/** A discount on one line: an amount in pesos or a percent, one per line (ADR 0056). */
export type LineDiscount =
  { type: 'amount'; value: number } | { type: 'percent'; value: number }

/**
 * One invoice line as the totals need it. The values are already valid (T4 schema): price ≥ 0 with up to
 * 2 decimals and without ITBIS (ADR 0053), quantity > 0 with up to 2 decimals (ADR 0142), and a discount
 * that is not negative nor larger than price × quantity (ADR 0056).
 */
export interface InvoiceLineInput {
  unitPrice: number
  quantity: number
  itbisRate: ItbisRateCode
  discount?: LineDiscount | null
}

export interface LineAmounts {
  /** Price × quantity (formato-e-cf-v1.0.pdf p. 44). */
  grossCents: number
  /** <DescuentoMonto> of the line (p. 40). */
  discountCents: number
  /** <MontoItem>: price × quantity − discount (p. 44). */
  amountCents: number
}

/** Taxed rates: 1 = ITBIS 18 %, 2 = ITBIS 16 %, 3 = ITBIS 0 %. Rate 4 (Exento) is not taxed. */
export type TaxedRateCode = 1 | 2 | 3

export interface InvoiceTotals {
  /** <MontoGravadoI1>, <MontoGravadoI2>, <MontoGravadoI3>. */
  taxedByRate: Record<TaxedRateCode, number>
  /** <MontoExento>: lines with rate 4. */
  exemptCents: number
  /** <MontoGravadoTotal> = I1 + I2 + I3. */
  taxedTotalCents: number
  /** <TotalITBIS1>, <TotalITBIS2>, <TotalITBIS3>. */
  itbisByRate: Record<TaxedRateCode, number>
  /** <TotalITBIS> = ITBIS1 + ITBIS2 + ITBIS3. */
  itbisTotalCents: number
  /** <MontoTotal> = MontoGravadoTotal + MontoExento + TotalITBIS. */
  totalCents: number
}

const TAXED_RATES: readonly TaxedRateCode[] = [1, 2, 3]

/** Pesos with up to 2 decimals → whole cents. Rounding absorbs the binary error (0.29 × 100 = 28.999…). */
export function toCents(pesos: number): number {
  return Math.round(pesos * 100)
}

/** Whole cents → pesos. */
export function fromCents(cents: number): number {
  return cents / 100
}

/** A quantity or percent with up to 2 decimals → whole hundredths (1.5 → 150). */
export function toHundredths(value: number): number {
  return Math.round(value * 100)
}

/**
 * numerator ÷ divisor rounded with the DGII rule: the dropped part rounds up from one half
 * (informe-tecnico-e-cf-v1.0.pdf §13). Both values are whole numbers ≥ 0; the math is integer only.
 */
export function roundHalfUpDiv(
  numerator: bigint | number,
  divisor: bigint | number,
): number {
  const n = BigInt(numerator)
  const d = BigInt(divisor)
  // floor((2n + d) / 2d) = floor(n / d + 1/2): exact halves go up, as §13 says.
  // BigInt(2) instead of the literal 2n: Vite's dependency step targets es2019, where esbuild warns about literals.
  const two = BigInt(2)
  const result = (two * n + d) / (two * d)
  if (result > BigInt(Number.MAX_SAFE_INTEGER)) {
    throw new RangeError('The amount is too large to be represented exactly.')
  }
  return Number(result)
}

/** Amounts of one line (formato-e-cf-v1.0.pdf pp. 40 and 44; ADR 0056). */
export function lineAmounts(line: InvoiceLineInput): LineAmounts {
  const priceCents = BigInt(toCents(line.unitPrice))
  const quantity = BigInt(toHundredths(line.quantity))
  // Cents × hundredths: divide by 100 to get cents again.
  const grossCents = roundHalfUpDiv(priceCents * quantity, 100)

  let discountCents = 0
  if (line.discount?.type === 'amount') {
    discountCents = toCents(line.discount.value)
  } else if (line.discount?.type === 'percent') {
    // Price × percent × quantity (p. 40). Cents × hundredths of a unit × hundredths of a percent:
    // ÷ 100 (quantity) ÷ 100 (percent) ÷ 100 (percent to a fraction) = ÷ 1,000,000.
    const percent = BigInt(toHundredths(line.discount.value))
    discountCents = roundHalfUpDiv(priceCents * quantity * percent, 1_000_000)
  }

  return { grossCents, discountCents, amountCents: grossCents - discountCents }
}

/** Totals area of the e-CF (formato-e-cf-v1.0.pdf pp. 18–24). */
export function invoiceTotals(
  lines: readonly InvoiceLineInput[],
): InvoiceTotals {
  const taxedByRate: Record<TaxedRateCode, number> = { 1: 0, 2: 0, 3: 0 }
  let exemptCents = 0
  for (const line of lines) {
    const { amountCents } = lineAmounts(line)
    if (line.itbisRate === 4) exemptCents += amountCents
    else taxedByRate[line.itbisRate] += amountCents
  }

  // ITBIS is computed on the taxed total of each rate, not line by line:
  // "Total ITBIS Tasa1 = Monto Gravado ITBIS tasa1 * ITBIS tasa" (fields 100–102, p. 21), rounded with §13.
  const itbisByRate: Record<TaxedRateCode, number> = { 1: 0, 2: 0, 3: 0 }
  for (const rate of TAXED_RATES) {
    itbisByRate[rate] = roundHalfUpDiv(
      BigInt(taxedByRate[rate]) * BigInt(itbisRateOf(rate).percent),
      100,
    )
  }

  const taxedTotalCents = taxedByRate[1] + taxedByRate[2] + taxedByRate[3]
  const itbisTotalCents = itbisByRate[1] + itbisByRate[2] + itbisByRate[3]
  return {
    taxedByRate,
    exemptCents,
    taxedTotalCents,
    itbisByRate,
    itbisTotalCents,
    totalCents: taxedTotalCents + exemptCents + itbisTotalCents,
  }
}
