/**
 * Splitting the document into printed sheets (S10, ADRs 0206, 0209). Source of the repeated header:
 * informe-tecnico-e-cf-v1.0.pdf p. 29, note 41.
 */
import { describe, expect, it } from 'vitest'
import type { DocumentLine, InvoiceDocument } from './invoice-document'
import { LINES_PER_SHEET, paginateDocument } from './invoice-sheets'

function line(n: number): DocumentLine {
  return {
    quantity: '1',
    exempt: false,
    description: `Line ${n}`,
    unit: 'Unidad',
    price: '100.00',
    itbis: '18.00',
    amount: '100.00',
  }
}

function documentWith(count: number): InvoiceDocument {
  return {
    typeName: 'Factura de Crédito Fiscal Electrónica',
    encf: 'E310000000001',
    sequenceExpiry: '31/12/2027',
    issuer: {
      legalName: 'Comercial Ejemplo SRL',
      tradeName: 'Comercial Ejemplo',
      rnc: '1-31-23456-7',
      address: 'Av. Winston Churchill 1099',
      municipality: 'Santo Domingo de Guzmán',
      province: 'Distrito Nacional',
    },
    issueDate: '21/12/2026',
    buyer: null,
    lines: Array.from({ length: count }, (_, index) => line(index + 1)),
    totals: { taxed: '1.00', exempt: '0.00', itbis: '0.18', total: '1.18' },
    mark: 'Vista previa — No válido como comprobante fiscal hasta tener código QR.',
  }
}

const descriptions = (lines: DocumentLine[]) =>
  lines.map((item) => item.description)

describe('paginateDocument: how many sheets (ADR 0209)', () => {
  it('puts 10 lines per sheet', () => {
    expect(LINES_PER_SHEET).toBe(10)
  })

  it.each([
    [1, 1],
    [10, 1],
    [11, 2],
    [20, 2],
    [21, 3],
    [100, 10],
  ])('%i lines need %i sheet(s)', (lines, sheets) => {
    expect(paginateDocument(documentWith(lines))).toHaveLength(sheets)
  })

  it('gives one sheet, with no lines, to a document without lines', () => {
    const sheets = paginateDocument(documentWith(0))
    expect(sheets).toHaveLength(1)
    expect(sheets[0]?.lines).toEqual([])
  })
})

describe('paginateDocument: the lines', () => {
  it('keeps every line once and in order, 10 per sheet, the rest on the last', () => {
    const sheets = paginateDocument(documentWith(23))
    expect(sheets.map((sheet) => sheet.lines.length)).toEqual([10, 10, 3])
    expect(sheets.flatMap((sheet) => descriptions(sheet.lines))).toEqual(
      Array.from({ length: 23 }, (_, index) => `Line ${index + 1}`),
    )
  })
})

describe('paginateDocument: page numbers (S10)', () => {
  it('prints "Página N de M" on every sheet', () => {
    expect(
      paginateDocument(documentWith(25)).map((sheet) => sheet.pageText),
    ).toEqual(['Página 1 de 3', 'Página 2 de 3', 'Página 3 de 3'])
  })

  it('prints "Página 1 de 1" on a one-sheet document', () => {
    expect(paginateDocument(documentWith(3))[0]?.pageText).toBe('Página 1 de 1')
  })
})

describe('paginateDocument: the full header on every sheet (ADR 0206)', () => {
  it('repeats type, e-NCF, expiry, issuer, date, buyer and mark on each sheet', () => {
    const source = documentWith(15)
    const { lines: _lines, totals: _totals, ...header } = source
    for (const sheet of paginateDocument(source)) {
      expect(sheet.header).toEqual(header)
    }
  })
})

describe('paginateDocument: totals and QR box only on the last sheet (ADR 0204)', () => {
  it('gives the totals and the QR box to the last sheet only', () => {
    const source = documentWith(25)
    const sheets = paginateDocument(source)
    expect(sheets.map((sheet) => sheet.totals)).toEqual([
      null,
      null,
      source.totals,
    ])
    expect(sheets.map((sheet) => sheet.isLast)).toEqual([false, false, true])
  })

  it('a one-sheet document is its own last sheet, with totals', () => {
    const source = documentWith(2)
    const [sheet] = paginateDocument(source)
    expect(sheet?.isLast).toBe(true)
    expect(sheet?.totals).toEqual(source.totals)
  })
})

describe('paginateDocument: what continues on the next sheet (board 01)', () => {
  it('says on which page the lines continue, except on the last sheet', () => {
    expect(
      paginateDocument(documentWith(25)).map((sheet) => sheet.continuesText),
    ).toEqual(['Continúa en la página 2', 'Continúa en la página 3', null])
  })

  it('has no "continúa" text on a one-sheet document', () => {
    expect(paginateDocument(documentWith(10))[0]?.continuesText).toBeNull()
  })
})

describe('paginateDocument: the footer (board 01)', () => {
  it('prints the issuer razón social and RNC at the foot of every sheet', () => {
    expect(
      paginateDocument(documentWith(15)).map((sheet) => sheet.footerText),
    ).toEqual([
      'Comercial Ejemplo SRL · RNC 1-31-23456-7',
      'Comercial Ejemplo SRL · RNC 1-31-23456-7',
    ])
  })
})
