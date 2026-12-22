import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { validationErrorsByPath } from '../errors'
import {
  E_CF_TYPES,
  INCOME_TYPES,
  formatEncf,
  invoiceInputSchema,
  invoiceSchema,
  PAYMENT_METHODS,
  PAYMENT_TYPES,
  todayInSantoDomingo,
} from './factura'

const CLIENTE_ID = '3f0c2a52-7f43-4c1e-9b8e-2d6a4f1e9c01'
const SERVICIO_ID = '8a1d6e2b-5c3f-4a7d-9e0b-1f2c3d4e5f60'

// "Now" in these tests: 4 December 2026 at 10:00 in Santo Domingo (UTC−4).
const NOW = new Date('2026-12-04T14:00:00Z')

// A valid line typed by hand; each test changes only what it checks.
function line(overrides: Record<string, unknown> = {}) {
  return {
    serviceId: null,
    name: 'Soporte técnico por hora',
    itemType: 'servicio',
    unitPrice: 4000,
    quantity: 1.5,
    itbisRate: 1,
    discount: null,
    saveToCatalog: false,
    ...overrides,
  }
}

// A valid e-CF 31 paid in cash; each test changes only what it checks.
function invoice(overrides: Record<string, unknown> = {}) {
  return {
    type: 31,
    issueDate: '2026-12-04',
    incomeType: 1,
    clienteId: CLIENTE_ID,
    paymentType: 1,
    paymentMethod: null,
    paymentDueDate: null,
    lines: [line()],
    ...overrides,
  }
}

function errorsFor(input: unknown) {
  const result = invoiceInputSchema.safeParse(input)
  if (result.success) return {}
  return validationErrorsByPath(result.error)
}

beforeEach(() => {
  vi.useFakeTimers()
  vi.setSystemTime(NOW)
})

afterEach(() => {
  vi.useRealTimers()
})

describe('DGII code lists', () => {
  it('offers the e-CF types of this story: 31 and 32 (ADR 0047)', () => {
    expect(E_CF_TYPES.map((t) => t.code)).toEqual([31, 32])
  })

  it('lists the six income types of field 8 <TipoIngresos> (formato-e-cf-v1.0.pdf p. 7; ADR 0054)', () => {
    expect(INCOME_TYPES.map((t) => t.code)).toEqual([1, 2, 3, 4, 5, 6])
    expect(INCOME_TYPES[0]?.label).toBe(
      '01 · Ingresos por operaciones (No financieros)',
    )
  })

  it('lists the three payment types of field 9 <TipoPago> (p. 8; ADR 0050)', () => {
    expect(PAYMENT_TYPES.map((t) => t.label)).toEqual([
      'Contado',
      'Crédito',
      'Gratuito',
    ])
  })

  it('lists the eight payment methods of field 12 <FormaPago> (p. 8; ADR 0050)', () => {
    expect(PAYMENT_METHODS.map((m) => m.code)).toEqual([1, 2, 3, 4, 5, 6, 7, 8])
  })
})

describe('todayInSantoDomingo: "today" in the Dominican Republic (ADR 0141)', () => {
  it('gives the date in Santo Domingo, not in UTC: at 21:00 on 4 Dec in RD it is already 5 Dec in UTC', () => {
    expect(todayInSantoDomingo(new Date('2026-12-05T01:00:00Z'))).toBe(
      '2026-12-04',
    )
  })

  it('uses the current time when no date is given', () => {
    expect(todayInSantoDomingo()).toBe('2026-12-04')
  })
})

describe('invoiceInputSchema: a valid invoice', () => {
  it('accepts a valid e-CF 31', () => {
    expect(invoiceInputSchema.safeParse(invoice()).success).toBe(true)
  })

  it('accepts an e-CF 32 under RD$250,000.00 without a client (ADR 0049)', () => {
    expect(errorsFor(invoice({ type: 32, clienteId: null }))).toEqual({})
  })
})

describe('invoiceInputSchema: type and issue date', () => {
  it('rejects a type other than 31 or 32', () => {
    expect(errorsFor(invoice({ type: 33 }))).toEqual({
      type: ['Elige el tipo de comprobante.'],
    })
  })

  it('accepts a past issue date (ADR 0140)', () => {
    expect(errorsFor(invoice({ issueDate: '2026-11-15' }))).toEqual({})
  })

  it('rejects an issue date after today in Santo Domingo (ADR 0141)', () => {
    expect(errorsFor(invoice({ issueDate: '2026-12-05' }))).toEqual({
      issueDate: ['La fecha no puede ser posterior a hoy.'],
    })
  })

  it('rejects a text that is not a date', () => {
    expect(errorsFor(invoice({ issueDate: '04/12/2026' }))).toEqual({
      issueDate: ['Elige la fecha de emisión.'],
    })
  })

  it('rejects an unknown income type', () => {
    expect(errorsFor(invoice({ incomeType: 7 }))).toEqual({
      incomeType: ['Elige el tipo de ingreso.'],
    })
  })
})

describe('invoiceInputSchema: the client', () => {
  it('requires the client on an e-CF 31', () => {
    expect(errorsFor(invoice({ clienteId: null }))).toEqual({
      clienteId: ['Elige el cliente.'],
    })
  })

  it('requires the client on an e-CF 32 whose total reaches RD$250,000.00 (≥, Formato pp. 11–12; ADR 0049)', () => {
    // 211,864.41 + 18 % ITBIS = 250,000.00 exactly.
    const input = invoice({
      type: 32,
      clienteId: null,
      lines: [line({ unitPrice: 211864.41, quantity: 1 })],
    })
    expect(errorsFor(input)).toEqual({
      clienteId: [
        'El total llega a RD$250,000.00: agrega un cliente con RNC o cédula.',
      ],
    })
  })

  it('does not require the client on an e-CF 32 one cent under RD$250,000.00', () => {
    // 211,864.40 + 18 % ITBIS = 249,999.99.
    const input = invoice({
      type: 32,
      clienteId: null,
      lines: [line({ unitPrice: 211864.4, quantity: 1 })],
    })
    expect(errorsFor(input)).toEqual({})
  })
})

describe('invoiceInputSchema: payment (ADR 0050)', () => {
  it('rejects Gratuito on an e-CF 31: "no son válidas para crédito fiscal" (field 9, p. 8)', () => {
    expect(errorsFor(invoice({ paymentType: 3 }))).toEqual({
      paymentType: [
        'Una factura gratuita no puede ser de crédito fiscal (31).',
      ],
    })
  })

  it('accepts Gratuito on an e-CF 32', () => {
    expect(errorsFor(invoice({ type: 32, paymentType: 3 }))).toEqual({})
  })

  it('requires the payment due date on a credit sale (field 10, p. 8)', () => {
    expect(errorsFor(invoice({ paymentType: 2 }))).toEqual({
      paymentDueDate: ['Elige la fecha límite de pago.'],
    })
  })

  it('rejects a payment due date before the issue date (field 10: "≥ Fecha de emisión")', () => {
    expect(
      errorsFor(invoice({ paymentType: 2, paymentDueDate: '2026-12-03' })),
    ).toEqual({
      paymentDueDate: [
        'La fecha límite de pago no puede ser anterior a la fecha de emisión.',
      ],
    })
  })

  it('accepts a payment due date on the issue date or later', () => {
    expect(
      errorsFor(invoice({ paymentType: 2, paymentDueDate: '2026-12-04' })),
    ).toEqual({})
    expect(
      errorsFor(invoice({ paymentType: 2, paymentDueDate: '2027-01-03' })),
    ).toEqual({})
  })

  it('drops the payment due date when the sale is not on credit (hidden fields are not sent, ADR 0052)', () => {
    const data = invoiceInputSchema.parse(
      invoice({ paymentType: 1, paymentDueDate: '2027-01-03' }),
    )
    expect(data.paymentDueDate).toBeNull()
  })

  it('rejects "Bonos o Certificados de regalo" on an e-CF 31 (field 12: "el e-CF debe ser tipo 32")', () => {
    expect(errorsFor(invoice({ paymentMethod: 5 }))).toEqual({
      paymentMethod: [
        'Los bonos o certificados de regalo solo valen en facturas de consumo (32).',
      ],
    })
  })

  it('accepts "Bonos o Certificados de regalo" on an e-CF 32', () => {
    expect(errorsFor(invoice({ type: 32, paymentMethod: 5 }))).toEqual({})
  })

  it('rejects an unknown payment method', () => {
    expect(errorsFor(invoice({ paymentMethod: 9 }))).toEqual({
      paymentMethod: ['Elige una forma de pago válida.'],
    })
  })
})

describe('invoiceInputSchema: the lines', () => {
  it('requires at least one line', () => {
    expect(errorsFor(invoice({ lines: [] }))).toEqual({
      lines: ['Agrega al menos una línea.'],
    })
  })

  it('accepts 100 lines and rejects 101 (ADR 0143)', () => {
    expect(
      errorsFor(invoice({ lines: Array.from({ length: 100 }, () => line()) })),
    ).toEqual({})
    expect(
      errorsFor(invoice({ lines: Array.from({ length: 101 }, () => line()) })),
    ).toEqual({
      lines: ['La factura admite como máximo 100 líneas.'],
    })
  })

  it('uses the service rules for name, price and ITBIS rate, with their messages', () => {
    const input = invoice({
      lines: [line({ name: ' ', unitPrice: -1, itbisRate: 9 })],
    })
    expect(errorsFor(input)).toEqual({
      'lines.0.name': ['Escribe el nombre del servicio.'],
      'lines.0.unitPrice': ['El precio no puede ser negativo.'],
      'lines.0.itbisRate': ['Elige la tasa de ITBIS.'],
    })
  })

  it('defaults a typed line to "servicio" when no item type is sent (decision of T4)', () => {
    const withoutType: Record<string, unknown> = line()
    delete withoutType.itemType
    const data = invoiceInputSchema.parse(invoice({ lines: [withoutType] }))
    expect(data.lines[0]?.itemType).toBe('servicio')
  })

  it('keeps a Tabla IV unit of measure on the line (ADR 0210)', () => {
    const data = invoiceInputSchema.parse(
      invoice({ lines: [line({ unitOfMeasure: 43 })] }),
    )
    expect(data.lines[0]?.unitOfMeasure).toBe(43)
  })

  it('leaves the unit of measure null when the line has none (ADRs 0124, 0210)', () => {
    const data = invoiceInputSchema.parse(invoice({ lines: [line()] }))
    expect(data.lines[0]?.unitOfMeasure).toBeNull()
  })

  it('rejects a unit of measure that is not in Tabla IV', () => {
    expect(
      errorsFor(invoice({ lines: [line({ unitOfMeasure: 9999 })] })),
    ).toEqual({
      'lines.0.unitOfMeasure': ['Elige una unidad de medida válida.'],
    })
  })

  it('accepts "bien" on a line (field 9 <IndicadorBienoServicio>, p. 36)', () => {
    expect(errorsFor(invoice({ lines: [line({ itemType: 'bien' })] }))).toEqual(
      {},
    )
  })

  it('accepts a quantity with up to 2 decimals and rejects a third (ADR 0142)', () => {
    expect(errorsFor(invoice({ lines: [line({ quantity: 2.25 })] }))).toEqual(
      {},
    )
    expect(errorsFor(invoice({ lines: [line({ quantity: 1.555 })] }))).toEqual({
      'lines.0.quantity': ['Usa como máximo 2 decimales.'],
    })
  })

  it('rejects a quantity of 0 or less (field 11, p. 36: "> 0")', () => {
    expect(errorsFor(invoice({ lines: [line({ quantity: 0 })] }))).toEqual({
      'lines.0.quantity': ['La cantidad debe ser mayor que 0.'],
    })
  })

  it('rejects a line whose price × quantity passes RD$999,999,999.99 (decision of T4)', () => {
    const input = invoice({
      lines: [line({ unitPrice: 999_999_999.99, quantity: 2 })],
    })
    expect(errorsFor(input)).toEqual({
      'lines.0.quantity': [
        'El monto de la línea no puede pasar de RD$999,999,999.99.',
      ],
    })
  })

  it('rejects a huge quantity with a message, never an exception', () => {
    const input = invoice({ lines: [line({ quantity: 1e15 })] })
    expect(errorsFor(input)).toEqual({
      'lines.0.quantity': [
        'El monto de la línea no puede pasar de RD$999,999,999.99.',
      ],
    })
  })
})

describe('invoiceInputSchema: discounts (ADR 0056)', () => {
  it('accepts a discount in pesos up to the line amount', () => {
    const input = invoice({
      lines: [line({ discount: { type: 'amount', value: 6000 } })],
    })
    expect(errorsFor(input)).toEqual({})
  })

  it('rejects a discount in pesos larger than price × quantity (the amount is never below 0, p. 44)', () => {
    const input = invoice({
      lines: [line({ discount: { type: 'amount', value: 6000.01 } })],
    })
    expect(errorsFor(input)).toEqual({
      'lines.0.discount': [
        'El descuento no puede pasar del monto de la línea.',
      ],
    })
  })

  it('accepts a percent with 2 decimals up to 100 (field 28, p. 41)', () => {
    expect(
      errorsFor(
        invoice({
          lines: [line({ discount: { type: 'percent', value: 12.5 } })],
        }),
      ),
    ).toEqual({})
    expect(
      errorsFor(
        invoice({
          lines: [line({ discount: { type: 'percent', value: 100 } })],
        }),
      ),
    ).toEqual({})
  })

  it('rejects a percent above 100', () => {
    const input = invoice({
      lines: [line({ discount: { type: 'percent', value: 100.01 } })],
    })
    expect(errorsFor(input)).toEqual({
      'lines.0.discount.value': ['El porcentaje no puede pasar de 100.'],
    })
  })

  it('rejects a discount of 0 or less (field 28: "> 0")', () => {
    const input = invoice({
      lines: [line({ discount: { type: 'amount', value: 0 } })],
    })
    expect(errorsFor(input)).toEqual({
      'lines.0.discount.value': ['El descuento debe ser mayor que 0.'],
    })
  })
})

describe('invoiceInputSchema: saving a typed line in the catalog (ADR 0144)', () => {
  it('keeps "saveToCatalog" on a typed line', () => {
    const data = invoiceInputSchema.parse(
      invoice({ lines: [line({ saveToCatalog: true })] }),
    )
    expect(data.lines[0]?.saveToCatalog).toBe(true)
  })

  it('drops "saveToCatalog" on a line that already comes from the catalog', () => {
    const data = invoiceInputSchema.parse(
      invoice({
        lines: [line({ serviceId: SERVICIO_ID, saveToCatalog: true })],
      }),
    )
    expect(data.lines[0]?.saveToCatalog).toBe(false)
  })

  it('defaults "saveToCatalog" to false when it is not sent', () => {
    const withoutFlag: Record<string, unknown> = line()
    delete withoutFlag.saveToCatalog
    const data = invoiceInputSchema.parse(invoice({ lines: [withoutFlag] }))
    expect(data.lines[0]?.saveToCatalog).toBe(false)
  })
})

// An emitted e-CF 31 as the API answers it; each test changes only what it checks.
function emitted(overrides: Record<string, unknown> = {}) {
  return {
    id: '5b7e9c1d-2a3f-4e6b-8c0d-9e1f2a3b4c5d',
    encf: 'E310000000001',
    type: 31,
    issueDate: '2026-12-04',
    incomeType: 1,
    buyer: {
      id: CLIENTE_ID,
      documentType: 'rnc',
      documentNumber: '131000001',
      businessName: 'Distribuidora Ejemplo SRL',
    },
    paymentType: 1,
    paymentMethod: null,
    paymentDueDate: null,
    sequenceExpiresOn: '2027-12-31',
    status: 'en-proceso',
    messages: [],
    sequenceUsed: true,
    lines: [
      {
        serviceId: null,
        name: 'Soporte técnico por hora',
        itemType: 'servicio',
        unitOfMeasure: 43,
        unitPrice: 4000,
        quantity: 1.5,
        itbisRate: 1,
        discount: null,
        discountAmount: 0,
        amount: 6000,
      },
    ],
    totals: {
      taxedByRate: { 1: 6000, 2: 0, 3: 0 },
      exempt: 0,
      taxedTotal: 6000,
      itbisByRate: { 1: 1080, 2: 0, 3: 0 },
      itbisTotal: 1080,
      total: 7080,
    },
    ...overrides,
  }
}

describe('invoiceInputSchema: every error at once (S3)', () => {
  it('reports the missing client and a line with no price together, not one after the other', () => {
    expect(
      errorsFor(
        invoice({ clienteId: null, lines: [line({ unitPrice: undefined })] }),
      ),
    ).toEqual({
      clienteId: ['Elige el cliente.'],
      'lines.0.unitPrice': [expect.any(String)],
    })
  })

  it('reports the payment rules while a line is still invalid', () => {
    const errors = errorsFor(
      invoice({
        paymentType: 2,
        paymentDueDate: null,
        lines: [line({ unitPrice: undefined })],
      }),
    )
    expect(Object.keys(errors).sort()).toEqual([
      'lines.0.unitPrice',
      'paymentDueDate',
    ])
  })

  it('still checks the RD$250,000 buyer rule when a payment rule failed (both rules, one answer)', () => {
    // 211,864.41 + 18 % ITBIS = 250,000.00 exactly.
    const errors = errorsFor(
      invoice({
        type: 32,
        clienteId: null,
        paymentType: 2,
        paymentDueDate: null,
        lines: [line({ unitPrice: 211_864.41 })],
      }),
    )
    expect(Object.keys(errors).sort()).toEqual(['clienteId', 'paymentDueDate'])
  })

  it('waits for valid lines to check the RD$250,000 buyer rule of an e-CF 32, which needs the total', () => {
    const errors = errorsFor(
      invoice({
        type: 32,
        clienteId: null,
        lines: [line({ unitPrice: undefined })],
      }),
    )
    expect(Object.keys(errors)).toEqual(['lines.0.unitPrice'])
  })
})

describe('formatEncf: the e-NCF number (ADR 0055)', () => {
  it('writes E, the type and the sequence in 10 digits', () => {
    expect(formatEncf(31, 1)).toBe('E310000000001')
    expect(formatEncf(32, 1234567890)).toBe('E321234567890')
  })
})

describe('invoiceSchema: an emitted invoice as the API answers it', () => {
  it('accepts an emitted e-CF 31', () => {
    expect(invoiceSchema.safeParse(emitted()).success).toBe(true)
  })

  it('requires the unit of measure of each line, null when it has none (ADR 0210)', () => {
    const base = emitted()
    const withUnit = (unitOfMeasure: unknown) => ({
      ...base,
      lines: [{ ...base.lines[0], unitOfMeasure }],
    })
    expect(invoiceSchema.safeParse(withUnit(null)).success).toBe(true)
    expect(invoiceSchema.safeParse(withUnit(9999)).success).toBe(false)
    expect(invoiceSchema.safeParse(withUnit(undefined)).success).toBe(false)
  })

  it('accepts an emitted e-CF 32 with no buyer and no sequence expiry', () => {
    const input = emitted({
      type: 32,
      encf: 'E320000000001',
      buyer: null,
      sequenceExpiresOn: null,
    })
    expect(invoiceSchema.safeParse(input).success).toBe(true)
  })

  it('carries one of the four DGII estados (informe técnico p. 16; ADR 0161)', () => {
    expect(
      invoiceSchema.safeParse(emitted({ status: 'rechazado' })).success,
    ).toBe(true)
    expect(
      invoiceSchema.safeParse(emitted({ status: 'anulado' })).success,
    ).toBe(false)
    expect(
      invoiceSchema.safeParse(emitted({ status: undefined })).success,
    ).toBe(false)
  })

  it.each(['messages', 'sequenceUsed'])(
    'requires %s, as the DGII answers it (ADRs 0182, 0186)',
    (field) => {
      expect(
        invoiceSchema.safeParse(emitted({ [field]: undefined })).success,
      ).toBe(false)
    },
  )

  it('rejects an e-NCF that does not match the type', () => {
    expect(
      invoiceSchema.safeParse(emitted({ encf: 'E320000000001' })).success,
    ).toBe(false)
  })

  it('rejects an e-NCF without 10 digits', () => {
    expect(
      invoiceSchema.safeParse(emitted({ encf: 'E31000001' })).success,
    ).toBe(false)
  })

  it('requires the sequence expiry on 31 and rejects it on 32 (FechaVencimientoSecuencia, Formato p. 5)', () => {
    expect(
      invoiceSchema.safeParse(emitted({ sequenceExpiresOn: null })).success,
    ).toBe(false)
    const on32 = emitted({
      type: 32,
      encf: 'E320000000001',
      sequenceExpiresOn: '2027-12-31',
    })
    expect(invoiceSchema.safeParse(on32).success).toBe(false)
  })
})
