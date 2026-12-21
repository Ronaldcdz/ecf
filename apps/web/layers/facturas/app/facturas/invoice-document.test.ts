// The printed invoice as data (S6, S8): what each block of the sheet shows for a draft and for an emitted
// invoice. Source of the layout: informe-tecnico-e-cf-v1.0.pdf §18.2 (pp. 29-32); board 01-hoja-sobria.
import { invoiceTotals } from '@ecf/shared'
import type { Cliente, Invoice } from '@ecf/shared'
import { describe, expect, it } from 'vitest'
import { emittedInvoice } from './fixtures'
import {
  DRAFT_MARK,
  EMITTED_MARK,
  invoiceDocument,
  NOT_ASSIGNED_TEXT,
  TYPE_NAMES,
} from './invoice-document'
import type { IssuerData } from './invoice-document'
import { countedLines, emptyLine } from './invoice-lines'
import type { LineForm } from './invoice-lines'
import { emptyInvoiceForm, withType } from './invoice-form'

// Same data as DEMO_SESSION.company (layers/auth/shared/utils/demo-account.ts); the auth layer's file is not
// imported here because a layer does not reach into another one (ADR 0153).
const ISSUER: IssuerData = {
  name: 'Comercial Ejemplo SRL',
  tradeName: 'Comercial Ejemplo',
  rnc: '131234567',
  address: 'Av. Winston Churchill 1099',
  municipality: '010100',
  province: '010000',
}

const CLIENTE: Cliente = {
  id: '00000000-0000-4000-9000-000000000001',
  documentType: 'rnc',
  documentNumber: '101123456',
  businessName: 'Ferretería El Progreso SRL',
  email: null,
  address: null,
  province: null,
  municipality: null,
}

function line(overrides: Partial<LineForm>): LineForm {
  return {
    ...emptyLine('l1'),
    name: 'Soporte técnico',
    priceText: '1,000.00',
    itbisRate: 1,
    ...overrides,
  }
}

function draft(
  lines: LineForm[],
  options: {
    type?: 31 | 32
    discountsOn?: boolean
    cliente?: Cliente | null
  } = {},
) {
  const { type = 31, discountsOn = false, cliente = CLIENTE } = options
  return {
    kind: 'draft' as const,
    header: withType(emptyInvoiceForm('2026-12-04'), type),
    lines,
    discountsOn,
    cliente,
  }
}

describe('invoiceDocument · type of e-CF in words', () => {
  it('names 31 and 32 as the DGII prints them (Formato p. 5; Informe §18.2.1.A)', () => {
    expect(TYPE_NAMES[31]).toBe('Factura de Crédito Fiscal Electrónica')
    expect(TYPE_NAMES[32]).toBe('Factura de Consumo Electrónica')
    expect(invoiceDocument(draft([line({})]), ISSUER).typeName).toBe(
      'Factura de Crédito Fiscal Electrónica',
    )
    expect(
      invoiceDocument(draft([line({})], { type: 32 }), ISSUER).typeName,
    ).toBe('Factura de Consumo Electrónica')
    expect(
      invoiceDocument({ kind: 'emitted', invoice: emittedInvoice() }, ISSUER)
        .typeName,
    ).toBe('Factura de Crédito Fiscal Electrónica')
  })
})

describe('invoiceDocument · e-NCF and sequence expiry', () => {
  it('a draft 31 has no e-NCF and its expiry says it is assigned on emitting (ADR 0055)', () => {
    const doc = invoiceDocument(draft([line({})]), ISSUER)
    expect(NOT_ASSIGNED_TEXT).toBe('Se asigna al emitir')
    expect(doc.encf).toBeNull()
    expect(doc.sequenceExpiry).toBe('Se asigna al emitir')
  })

  it('a draft 32 has no expiry at all', () => {
    const doc = invoiceDocument(draft([line({})], { type: 32 }), ISSUER)
    expect(doc.encf).toBeNull()
    expect(doc.sequenceExpiry).toBeNull()
  })

  it('an emitted 31 shows its e-NCF and its expiry as day/month/year', () => {
    const doc = invoiceDocument(
      { kind: 'emitted', invoice: emittedInvoice() },
      ISSUER,
    )
    expect(doc.encf).toBe('E310000000001')
    expect(doc.sequenceExpiry).toBe('31/12/2027')
  })

  it('an emitted 32 shows its e-NCF and no expiry', () => {
    const doc = invoiceDocument(
      {
        kind: 'emitted',
        invoice: emittedInvoice({
          type: 32,
          encf: 'E320000000001',
          sequenceExpiresOn: null,
        }),
      },
      ISSUER,
    )
    expect(doc.encf).toBe('E320000000001')
    expect(doc.sequenceExpiry).toBeNull()
  })
})

describe('invoiceDocument · issuer', () => {
  it('prints razón social, nombre comercial, formatted RNC, address and Tabla III names', () => {
    const { issuer } = invoiceDocument(draft([line({})]), ISSUER)
    expect(issuer).toEqual({
      legalName: 'Comercial Ejemplo SRL',
      tradeName: 'Comercial Ejemplo',
      rnc: '1-31-23456-7',
      address: 'Av. Winston Churchill 1099',
      municipality: 'Santo Domingo de Guzmán',
      province: 'Distrito Nacional',
    })
  })

  it('has no nombre comercial when the company has none', () => {
    const { issuer } = invoiceDocument(draft([line({})]), {
      ...ISSUER,
      tradeName: null,
    })
    expect(issuer.tradeName).toBeNull()
    expect(issuer.legalName).toBe('Comercial Ejemplo SRL')
  })

  it('prints the issue date as day/month/year', () => {
    expect(invoiceDocument(draft([line({})]), ISSUER).issueDate).toBe(
      '04/12/2026',
    )
    expect(
      invoiceDocument(
        {
          kind: 'emitted',
          invoice: emittedInvoice({ issueDate: '2026-01-09' }),
        },
        ISSUER,
      ).issueDate,
    ).toBe('09/01/2026')
  })
})

describe('invoiceDocument · buyer', () => {
  it('prints the razón social and the RNC with its mask (9 digits)', () => {
    expect(invoiceDocument(draft([line({})]), ISSUER).buyer).toEqual({
      name: 'Ferretería El Progreso SRL',
      documentLabel: 'RNC',
      document: '1-01-12345-6',
    })
  })

  it('prints a cédula with its mask (11 digits)', () => {
    const cliente: Cliente = {
      ...CLIENTE,
      documentType: 'cedula',
      documentNumber: '00112345678',
    }
    expect(
      invoiceDocument(draft([line({})], { cliente }), ISSUER).buyer,
    ).toEqual({
      name: 'Ferretería El Progreso SRL',
      documentLabel: 'Cédula',
      document: '001-1234567-8',
    })
  })

  it('has no buyer block without a client (draft and emitted 32)', () => {
    expect(
      invoiceDocument(draft([line({})], { type: 32, cliente: null }), ISSUER)
        .buyer,
    ).toBeNull()
    expect(
      invoiceDocument(
        {
          kind: 'emitted',
          invoice: emittedInvoice({
            type: 32,
            encf: 'E320000000001',
            sequenceExpiresOn: null,
            buyer: null,
          }),
        },
        ISSUER,
      ).buyer,
    ).toBeNull()
  })

  it('takes the buyer of an emitted invoice from its own copy', () => {
    expect(
      invoiceDocument({ kind: 'emitted', invoice: emittedInvoice() }, ISSUER)
        .buyer,
    ).toEqual({
      name: 'Ferretería El Progreso SRL',
      documentLabel: 'RNC',
      document: '1-01-12345-6',
    })
  })
})

describe('invoiceDocument · lines', () => {
  it('shows a taxed line with its unit in words, price, ITBIS amount and value', () => {
    const doc = invoiceDocument(
      draft([
        line({ quantityText: '4', priceText: '3,500.00', unitOfMeasure: 43 }),
      ]),
      ISSUER,
    )
    expect(doc.lines).toEqual([
      {
        quantity: '4',
        exempt: false,
        description: 'Soporte técnico',
        unit: 'Unidad',
        price: '3,500.00',
        itbis: '2,520.00',
        amount: '14,000.00',
      },
    ])
  })

  it('marks an exempt line (rate 4) with exempt: true and no ITBIS amount', () => {
    const [row] = invoiceDocument(
      draft([line({ itbisRate: 4, priceText: '8,000.00' })]),
      ISSUER,
    ).lines
    expect(row?.exempt).toBe(true)
    expect(row?.itbis).toBe('—')
    expect(row?.amount).toBe('8,000.00')
  })

  it('leaves the unit empty for a line with none (ADR 0210)', () => {
    const [row] = invoiceDocument(
      draft([line({ unitOfMeasure: null })]),
      ISSUER,
    ).lines
    expect(row?.unit).toBe('')
  })

  it('shows a rate 3 line (ITBIS 0 %) as taxed with 0.00', () => {
    const [row] = invoiceDocument(draft([line({ itbisRate: 3 })]), ISSUER).lines
    expect(row?.exempt).toBe(false)
    expect(row?.itbis).toBe('0.00')
  })

  it('shows quantities with up to two decimals', () => {
    const [row] = invoiceDocument(
      draft([line({ quantityText: '1.5' })]),
      ISSUER,
    ).lines
    expect(row?.quantity).toBe('1.5')
    expect(row?.amount).toBe('1,500.00')
  })

  it('uses the discounted amount when discounts are on', () => {
    const lines = [
      line({
        quantityText: '2',
        discountType: 'percent',
        discountText: '10',
      }),
    ]
    const on = invoiceDocument(draft(lines, { discountsOn: true }), ISSUER)
    expect(on.lines[0]?.amount).toBe('1,800.00')
    expect(on.lines[0]?.itbis).toBe('324.00')
    expect(on.totals.total).toBe('2,124.00')

    const off = invoiceDocument(draft(lines, { discountsOn: false }), ISSUER)
    expect(off.lines[0]?.amount).toBe('2,000.00')
  })

  it('leaves out of a draft the rows whose numbers are not valid yet', () => {
    const doc = invoiceDocument(
      draft([line({ priceText: '' }), line({ key: 'l2', name: 'Otra' })]),
      ISSUER,
    )
    expect(doc.lines.map((row) => row.description)).toEqual(['Otra'])
  })

  it('shows the lines of an emitted invoice from its own copy', () => {
    const invoice = emittedInvoice()
    const doc = invoiceDocument({ kind: 'emitted', invoice }, ISSUER)
    expect(doc.lines).toEqual([
      {
        quantity: '1.5',
        exempt: false,
        description: 'Soporte técnico por hora',
        unit: 'Unidad',
        price: '4,000.00',
        itbis: '1,080.00',
        amount: '6,000.00',
      },
    ])
  })

  it('marks an exempt line of an emitted invoice', () => {
    const base = emittedInvoice()
    const invoice: Invoice = {
      ...base,
      lines: base.lines.map((l) => ({
        ...l,
        itbisRate: 4,
        unitOfMeasure: null,
      })),
    }
    const [row] = invoiceDocument({ kind: 'emitted', invoice }, ISSUER).lines
    expect(row?.exempt).toBe(true)
    expect(row?.itbis).toBe('—')
    expect(row?.unit).toBe('')
  })
})

describe('invoiceDocument · totals', () => {
  it('a draft shows the shared totals of its counted lines (ADR 0138)', () => {
    const lines = [
      line({ quantityText: '3', priceText: '333.33' }),
      line({ key: 'l2', itbisRate: 4, priceText: '500.00' }),
      line({ key: 'l3', itbisRate: 2, priceText: '100.00' }),
    ]
    const expected = invoiceTotals(countedLines(lines, false))
    const { totals } = invoiceDocument(draft(lines), ISSUER)
    const money = (cents: number) =>
      (cents / 100).toLocaleString('en-US', {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
      })
    expect(totals).toEqual({
      taxed: money(expected.taxedTotalCents),
      exempt: money(expected.exemptCents),
      itbis: money(expected.itbisTotalCents),
      total: money(expected.totalCents),
    })
    expect(totals.exempt).toBe('500.00')
  })

  it('an emitted invoice shows the totals it carries', () => {
    const invoice = emittedInvoice({
      totals: {
        taxedByRate: { 1: 6000, 2: 0, 3: 0 },
        exempt: 1234.5,
        taxedTotal: 6000,
        itbisByRate: { 1: 1080, 2: 0, 3: 0 },
        itbisTotal: 1080,
        total: 8314.5,
      },
    })
    expect(
      invoiceDocument({ kind: 'emitted', invoice }, ISSUER).totals,
    ).toEqual({
      taxed: '6,000.00',
      exempt: '1,234.50',
      itbis: '1,080.00',
      total: '8,314.50',
    })
  })

  it('a draft with no counted lines shows zeros', () => {
    expect(invoiceDocument(draft([]), ISSUER).totals).toEqual({
      taxed: '0.00',
      exempt: '0.00',
      itbis: '0.00',
      total: '0.00',
    })
  })
})

describe('invoiceDocument · not-valid mark (S8, ADR 0205)', () => {
  it('has one text for the draft and one for the emitted invoice, exactly', () => {
    expect(DRAFT_MARK).toBe(
      'BORRADOR — Sin e-NCF. No válido como comprobante fiscal.',
    )
    expect(EMITTED_MARK).toBe(
      'Vista previa — No válido como comprobante fiscal hasta tener código QR.',
    )
    expect(invoiceDocument(draft([line({})]), ISSUER).mark).toBe(DRAFT_MARK)
    expect(
      invoiceDocument({ kind: 'emitted', invoice: emittedInvoice() }, ISSUER)
        .mark,
    ).toBe(EMITTED_MARK)
  })
})
