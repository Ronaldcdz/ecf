import { describe, expect, it } from 'vitest'
import {
  fromCents,
  invoiceTotals,
  lineAmounts,
  roundHalfUpDiv,
  toCents,
  toHundredths,
} from './totales'
import type { InvoiceLineInput } from './totales'

// A line at 18 % with no discount; each test changes only what it checks.
function line(overrides: Partial<InvoiceLineInput> = {}): InvoiceLineInput {
  return { unitPrice: 100, quantity: 1, itbisRate: 1, ...overrides }
}

describe('toCents / fromCents: money as whole cents (ADR 0139)', () => {
  it('turns pesos into whole cents', () => {
    expect(toCents(150.25)).toBe(15025)
    expect(toCents(26500)).toBe(2650000)
    expect(toCents(0)).toBe(0)
  })

  it('gives exact cents where pesos as a JS number are inexact (0.29 * 100 = 28.999…)', () => {
    expect(toCents(0.29)).toBe(29)
    expect(toCents(1.15)).toBe(115)
  })

  it('adds cents exactly, unlike 0.1 + 0.2 in pesos', () => {
    expect(0.1 + 0.2).not.toBe(0.3)
    expect(toCents(0.1) + toCents(0.2)).toBe(toCents(0.3))
  })

  it('turns cents back into pesos', () => {
    expect(fromCents(15025)).toBe(150.25)
    expect(fromCents(4999)).toBe(49.99)
  })
})

describe('toHundredths: quantities with up to 2 decimals (ADR 0142)', () => {
  it('turns a quantity into hundredths', () => {
    expect(toHundredths(1)).toBe(100)
    expect(toHundredths(1.5)).toBe(150)
    expect(toHundredths(0.01)).toBe(1)
    expect(toHundredths(2.35)).toBe(235)
  })
})

describe('roundHalfUpDiv: the DGII rounding rule (informe-tecnico-e-cf-v1.0.pdf §13)', () => {
  // §13: "Cuando el valor numérico del tercer decimal sea menor que 5, se debe mantener el valor del
  // segundo decimal, mientras que, si es igual o mayor a 5, se debe incrementar el segundo decimal".
  it('keeps the second decimal when the third is below 5: 750.5212 → 750.52 (§13, example 1)', () => {
    // 750.5212 pesos = 7,505,212 ten-thousandths; ÷ 100 gives cents.
    expect(roundHalfUpDiv(7_505_212, 100)).toBe(75_052)
  })

  it('raises the second decimal when the third is 5 or more: 750.5276 → 750.53 (§13, example 2)', () => {
    expect(roundHalfUpDiv(7_505_276, 100)).toBe(75_053)
  })

  it('rounds an exact half up: 27.045 → 27.05', () => {
    expect(roundHalfUpDiv(270_450, 100)).toBe(2_705)
  })

  it('refuses a result too large for an exact JS number instead of losing cents', () => {
    expect(() =>
      roundHalfUpDiv(BigInt(Number.MAX_SAFE_INTEGER) * 1000n, 1),
    ).toThrow(RangeError)
  })

  it('returns the exact result when nothing needs rounding', () => {
    expect(roundHalfUpDiv(500, 100)).toBe(5)
    expect(roundHalfUpDiv(0, 100)).toBe(0)
  })
})

describe('lineAmounts: one line of the invoice', () => {
  it('multiplies price by quantity (formato-e-cf-v1.0.pdf p. 44)', () => {
    expect(lineAmounts(line({ unitPrice: 26500, quantity: 1 }))).toEqual({
      grossCents: 2_650_000,
      discountCents: 0,
      amountCents: 2_650_000,
    })
  })

  it('accepts a quantity with decimals: 1.5 hours at RD$4,000.00 = RD$6,000.00 (ADR 0142)', () => {
    expect(
      lineAmounts(line({ unitPrice: 4000, quantity: 1.5 })).amountCents,
    ).toBe(600_000)
  })

  it('rounds the line amount with §13: RD$33.33 × 1.5 = 49.995 → RD$50.00', () => {
    expect(
      lineAmounts(line({ unitPrice: 33.33, quantity: 1.5 })).amountCents,
    ).toBe(5_000)
  })

  it('subtracts a discount in pesos (ADR 0056)', () => {
    const amounts = lineAmounts(
      line({ unitPrice: 26500, discount: { type: 'amount', value: 500 } }),
    )
    expect(amounts).toEqual({
      grossCents: 2_650_000,
      discountCents: 50_000,
      amountCents: 2_600_000,
    })
  })

  it('computes a percent discount as price × percent × quantity (ADR 0056; Formato p. 40)', () => {
    const amounts = lineAmounts(
      line({ unitPrice: 26500, discount: { type: 'percent', value: 10 } }),
    )
    expect(amounts).toEqual({
      grossCents: 2_650_000,
      discountCents: 265_000,
      amountCents: 2_385_000,
    })
  })

  it('rounds a percent discount with §13: 15 % of RD$99.99 = 14.9985 → RD$15.00', () => {
    const amounts = lineAmounts(
      line({ unitPrice: 99.99, discount: { type: 'percent', value: 15 } }),
    )
    expect(amounts.discountCents).toBe(1_500)
    expect(amounts.amountCents).toBe(8_499)
  })

  it('accepts a percent with 2 decimals (field 28 <SubDescuentoPorcentaje>, Formato p. 41)', () => {
    // 12.5 % of 2 × RD$1,000.00 = RD$250.00
    const amounts = lineAmounts(
      line({
        unitPrice: 1000,
        quantity: 2,
        discount: { type: 'percent', value: 12.5 },
      }),
    )
    expect(amounts.discountCents).toBe(25_000)
  })

  it('stays exact with the highest price (ADR 0136), a large quantity and a percent discount', () => {
    // price × quantity × percent in small units is 1.5 × 10^19, past Number.MAX_SAFE_INTEGER (≈ 9 × 10^15),
    // so the products are computed as BigInt.
    const amounts = lineAmounts(
      line({
        unitPrice: 999_999_999.99,
        quantity: 1000,
        discount: { type: 'percent', value: 15 },
      }),
    )
    expect(amounts).toEqual({
      grossCents: 99_999_999_999_000,
      discountCents: 14_999_999_999_850,
      amountCents: 84_999_999_999_150,
    })
  })

  it('gives an amount of 0 when the discount equals the whole line (the amount is never below 0, p. 44)', () => {
    const amounts = lineAmounts(
      line({ unitPrice: 100, discount: { type: 'percent', value: 100 } }),
    )
    expect(amounts.amountCents).toBe(0)
  })
})

describe('invoiceTotals: the totals area of the e-CF', () => {
  it('matches the DGII Facturador Gratuito: RD$26,500.00 at 18 % → ITBIS RD$4,770.00, total RD$31,270.00 (ADR 0053)', () => {
    const totals = invoiceTotals([line({ unitPrice: 26500 })])
    expect(totals.taxedByRate[1]).toBe(2_650_000)
    expect(totals.itbisByRate[1]).toBe(477_000)
    expect(totals.totalCents).toBe(3_127_000)
  })

  it('adds the lines of each rate and keeps exento apart (Formato fields MontoGravadoTotal and MontoExento)', () => {
    // The sample invoice of the approved design (canvas v119).
    const totals = invoiceTotals([
      line({ unitPrice: 26500, itbisRate: 1 }),
      line({ unitPrice: 4000, quantity: 1.5, itbisRate: 1 }),
      line({ unitPrice: 4000, itbisRate: 4 }),
    ])
    expect(totals).toEqual({
      taxedByRate: { 1: 3_250_000, 2: 0, 3: 0 },
      exemptCents: 400_000,
      taxedTotalCents: 3_250_000,
      itbisByRate: { 1: 585_000, 2: 0, 3: 0 },
      itbisTotalCents: 585_000,
      totalCents: 4_235_000,
    })
  })

  it('applies 16 % to rate 2 and 0 % to rate 3; rate 3 counts as taxed, exento does not', () => {
    const totals = invoiceTotals([
      line({ unitPrice: 1000, itbisRate: 2 }),
      line({ unitPrice: 500, itbisRate: 3 }),
      line({ unitPrice: 200, itbisRate: 4 }),
    ])
    expect(totals.itbisByRate).toEqual({ 1: 0, 2: 16_000, 3: 0 })
    expect(totals.taxedTotalCents).toBe(150_000)
    expect(totals.exemptCents).toBe(20_000)
    expect(totals.totalCents).toBe(186_000)
  })

  it('computes ITBIS on the taxed total of each rate, not line by line (Formato fields 100–102, p. 21)', () => {
    // Line by line: 0.03 × 18 % = 0.0054 → 0.01, three times = 0.03.
    // On the total, as the DGII says: 0.09 × 18 % = 0.0162 → 0.02.
    const totals = invoiceTotals([
      line({ unitPrice: 0.03 }),
      line({ unitPrice: 0.03 }),
      line({ unitPrice: 0.03 }),
    ])
    expect(totals.itbisByRate[1]).toBe(2)
  })

  it('rounds the ITBIS of each rate with §13: RD$150.25 at 18 % = 27.045 → RD$27.05', () => {
    expect(invoiceTotals([line({ unitPrice: 150.25 })]).itbisByRate[1]).toBe(
      2_705,
    )
  })

  it('uses the line amount after its discount as the taxed base (ADR 0056)', () => {
    const totals = invoiceTotals([
      line({ unitPrice: 26500, discount: { type: 'percent', value: 10 } }),
    ])
    expect(totals.taxedByRate[1]).toBe(2_385_000)
    expect(totals.itbisByRate[1]).toBe(429_300)
    expect(totals.totalCents).toBe(2_814_300)
  })

  it('gives zeros for an invoice with no lines', () => {
    expect(invoiceTotals([]).totalCents).toBe(0)
  })
})
