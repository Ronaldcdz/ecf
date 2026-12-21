/**
 * The logic of the lines editor and the totals panel as pure functions (S1, S2, S4, S9–S11;
 * ADRs 0048, 0056, 0144, 0152, 0155, 0156).
 */
import { describe, expect, it } from 'vitest'
import { invoiceTotals } from '@ecf/shared'
import type { Servicio } from '@ecf/shared'
import {
  discountAmountText,
  emptyLine,
  lineAmountText,
  lineFromServicio,
  linesWithoutDiscounts,
  moneyText,
  numberFromText,
  paymentMethodFromSelect,
  rateItems,
  summaryRows,
  toInvoiceLines,
} from './invoice-lines'
import type { LineForm } from './invoice-lines'

const SERVICIO: Servicio = {
  id: '00000000-0000-4000-9000-000000000001',
  name: 'Consultoría contable por hora',
  itemType: 'servicio',
  unitPrice: 2500,
  itbisRate: 1,
  description: null,
  unitOfMeasure: 19,
}

function line(overrides: Partial<LineForm> = {}): LineForm {
  return {
    ...emptyLine('k1'),
    name: 'Soporte técnico por hora',
    priceText: '4,000.00',
    quantityText: '1.5',
    itbisRate: 1,
    ...overrides,
  }
}

describe('emptyLine: "Agregar línea"', () => {
  it('starts typed by hand, as Servicio (ADR 0152), quantity 1, no price, no rate, not saved in the catalog', () => {
    expect(emptyLine('k1')).toEqual({
      key: 'k1',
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
    })
  })
})

describe('lineFromServicio: choosing a catalog service fills the line (ADR 0048)', () => {
  it('copies name, price, rate and type, and links the service; the quantity stays', () => {
    const filled = lineFromServicio(
      line({ quantityText: '3', saveToCatalog: true }),
      SERVICIO,
    )
    expect(filled).toMatchObject({
      serviceId: SERVICIO.id,
      name: 'Consultoría contable por hora',
      itemType: 'servicio',
      priceText: '2,500.00',
      itbisRate: 1,
      quantityText: '3',
      saveToCatalog: false,
    })
  })

  it('copies the service unit of measure (ADR 0210), and null when the service has none', () => {
    expect(lineFromServicio(line(), SERVICIO).unitOfMeasure).toBe(19)
    expect(
      lineFromServicio(line({ unitOfMeasure: 43 }), {
        ...SERVICIO,
        unitOfMeasure: null,
      }).unitOfMeasure,
    ).toBeNull()
  })
})

describe('numberFromText: what the user typed in a number field', () => {
  it('reads digits with commas and a decimal point', () => {
    expect(numberFromText('4,000.50')).toBe(4000.5)
    expect(numberFromText(' 1.5 ')).toBe(1.5)
  })

  it('gives undefined for an empty field and NaN for text that is not a number', () => {
    expect(numberFromText('')).toBeUndefined()
    expect(Number.isNaN(numberFromText('abc'))).toBe(true)
  })
})

describe('toInvoiceLines: the lines the schema validates', () => {
  it('turns the texts into numbers', () => {
    expect(toInvoiceLines([line()], false)).toEqual([
      {
        serviceId: null,
        name: 'Soporte técnico por hora',
        itemType: 'servicio',
        unitPrice: 4000,
        quantity: 1.5,
        itbisRate: 1,
        unitOfMeasure: null,
        discount: null,
        saveToCatalog: false,
      },
    ])
  })

  it('sends the unit of a catalog line, and null for a line typed by hand (ADR 0210)', () => {
    const fromCatalog = lineFromServicio(line(), SERVICIO)
    expect(toInvoiceLines([fromCatalog], false)[0]?.unitOfMeasure).toBe(19)
    expect(toInvoiceLines([line()], false)[0]?.unitOfMeasure).toBeNull()
  })

  it('sends the discount only while "Aplicar descuentos" is on', () => {
    const withDiscount = line({ discountType: 'percent', discountText: '10' })
    expect(toInvoiceLines([withDiscount], true)[0]?.discount).toEqual({
      type: 'percent',
      value: 10,
    })
    expect(toInvoiceLines([withDiscount], false)[0]?.discount).toBeNull()
  })

  it('sends no discount for an empty discount field', () => {
    expect(
      toInvoiceLines([line({ discountText: '' })], true)[0]?.discount,
    ).toBeNull()
  })

  it('keeps "Guardar en el catálogo" only on typed lines (ADR 0144)', () => {
    const fromCatalog = line({ serviceId: SERVICIO.id, saveToCatalog: true })
    expect(toInvoiceLines([fromCatalog], false)[0]?.saveToCatalog).toBe(false)
    expect(
      toInvoiceLines([line({ saveToCatalog: true })], false)[0]?.saveToCatalog,
    ).toBe(true)
  })
})

describe('linesWithoutDiscounts: turning "Aplicar descuentos" off erases them (ADR 0155)', () => {
  it('empties every discount and keeps everything else', () => {
    const lines = [
      line({ discountText: '10' }),
      line({ key: 'k2', discountType: 'amount', discountText: '500' }),
    ]
    expect(linesWithoutDiscounts(lines)).toEqual([
      { ...lines[0], discountText: '', discountType: 'percent' },
      { ...lines[1], discountText: '', discountType: 'percent' },
    ])
  })
})

describe('lineAmountText and discountAmountText: the amounts of each row (Formato pp. 40, 44)', () => {
  it('shows price × quantity − discount', () => {
    expect(lineAmountText(line(), false)).toBe('6,000.00')
    expect(
      lineAmountText(
        line({ priceText: '26,500.00', quantityText: '1', discountText: '10' }),
        true,
      ),
    ).toBe('23,850.00')
  })

  it('shows the discount in pesos under a percent discount', () => {
    expect(
      discountAmountText(
        line({ priceText: '26,500.00', quantityText: '1', discountText: '10' }),
        true,
      ),
    ).toBe('2,650.00')
  })

  it('shows nothing while the price or the quantity is not a valid number', () => {
    expect(lineAmountText(line({ priceText: '' }), false)).toBe('—')
    expect(lineAmountText(line({ quantityText: 'x' }), false)).toBe('—')
  })

  it('shows nothing for an amount past the line maximum, instead of an error (ADR 0151)', () => {
    expect(
      lineAmountText(
        line({ priceText: '999,999,999.99', quantityText: '1000000' }),
        false,
      ),
    ).toBe('—')
  })
})

describe('summaryRows: the totals panel (Formato fields 100–102, p. 21)', () => {
  it('shows the taxed amount and ITBIS of each rate used, then the exempt amount', () => {
    const totals = invoiceTotals([
      { unitPrice: 26500, quantity: 1, itbisRate: 1 },
      { unitPrice: 4000, quantity: 1.5, itbisRate: 1 },
      { unitPrice: 4000, quantity: 1, itbisRate: 4 },
    ])
    expect(summaryRows(totals)).toEqual([
      { label: 'Gravado 18 %', value: '32,500.00' },
      { label: 'ITBIS 18 %', value: '5,850.00' },
      { label: 'Exento', value: '4,000.00' },
    ])
  })

  it('shows the taxed amount at 0 % without an ITBIS row', () => {
    const totals = invoiceTotals([
      { unitPrice: 100, quantity: 1, itbisRate: 3 },
    ])
    expect(summaryRows(totals)).toEqual([
      { label: 'Gravado 0 %', value: '100.00' },
    ])
  })

  it('shows no rows for an empty invoice', () => {
    expect(summaryRows(invoiceTotals([]))).toEqual([])
  })
})

describe('the small helpers', () => {
  it('writes money with commas and 2 decimals', () => {
    expect(moneyText(42350)).toBe('42,350.00')
  })

  it('lists the four ITBIS rates', () => {
    expect(rateItems().map((r) => r.label)).toEqual([
      '18 %',
      '16 %',
      '0 %',
      'Exento',
    ])
  })

  // Review finding R3-pago-method-clear-untested: "Sin especificar" must send null.
  it('reads the payment method select: "Sin especificar" (0) is null, a known code is kept', () => {
    expect(paymentMethodFromSelect(0, 32)).toBeNull()
    expect(paymentMethodFromSelect(3, 31)).toBe(3)
    expect(paymentMethodFromSelect(5, 31)).toBeNull()
  })
})
