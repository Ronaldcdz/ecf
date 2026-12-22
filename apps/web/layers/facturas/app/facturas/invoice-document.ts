// The printed invoice as pure functions (S6, S8), so Vitest checks what each block of the sheet shows.
// The document component only renders these values; it formats nothing. Layout source:
// informe-tecnico-e-cf-v1.0.pdf §18.2 (pp. 29-32) and the board design/vista-previa-factura/01-hoja-sobria.html.
import {
  fromCents,
  invoiceTotals,
  lineAmounts,
  municipalityNameOf,
  provinceNameOf,
  unitOfMeasureOf,
} from '@ecf/shared'
import type {
  Cliente,
  DocumentType,
  ECfTypeCode,
  Invoice,
  ItbisRateCode,
} from '@ecf/shared'
import type { SessionCompany } from '../../../base/app/stores/session'
import { dateText } from './invoice-emitted'
import type { InvoiceFormState } from './invoice-form'
import { countedLines, moneyText } from './invoice-lines'
import type { LineForm } from './invoice-lines'

/** The issuer is the session's active company (ADR 0200), with municipio and provincia as Tabla III codes. */
export type IssuerData = SessionCompany

/**
 * The type of e-CF in words, as the DGII prints it: Formato e-CF v1.0 p. 5 (field 1, <TipoeCF> 31 and 32),
 * and Informe técnico §18.2.1.A (p. 29) asks for this denomination at the top right.
 */
export const TYPE_NAMES: Record<ECfTypeCode, string> = {
  31: 'Factura de Crédito Fiscal Electrónica',
  32: 'Factura de Consumo Electrónica',
}

/** What the draft prints where the DGII assigns the value on emitting: the e-NCF and the sequence expiry (ADR 0055). */
export const NOT_ASSIGNED_TEXT = 'Se asigna al emitir'

/** The not-valid mark of each sheet (S8, ADR 0205); the texts are part of the interface. */
export const DRAFT_MARK =
  'BORRADOR — Sin e-NCF. No válido como comprobante fiscal.'
export const EMITTED_MARK =
  'Vista previa — No válido como comprobante fiscal hasta tener código QR.'

export type InvoiceDocumentSource =
  | {
      kind: 'draft'
      header: InvoiceFormState
      lines: readonly LineForm[]
      discountsOn: boolean
      /** The client resolved by the caller from `header.clienteId`; null when there is none. */
      cliente: Cliente | null
    }
  | { kind: 'emitted'; invoice: Invoice }

export interface DocumentIssuer {
  legalName: string
  /** Nombre comercial, only if the company has one (Informe §18.2.1.B). */
  tradeName: string | null
  rnc: string
  address: string
  /** Name from Tabla III. */
  municipality: string
  /** Name from Tabla III. */
  province: string
}

export interface DocumentBuyer {
  name: string
  documentLabel: 'RNC' | 'Cédula'
  document: string
}

export interface DocumentLine {
  quantity: string
  /** Rate 4: the sheet prints "E" on the left of the description (Informe §18.2.2, p. 31). */
  exempt: boolean
  description: string
  /** Tabla IV name in words; empty when the line has no unit (ADR 0210). */
  unit: string
  price: string
  /** ITBIS amount of the line (as the board shows it); "—" for an exempt line. */
  itbis: string
  /** <MontoItem>: price × quantity − discount. */
  amount: string
}

export interface DocumentTotals {
  /** Subtotal gravado. */
  taxed: string
  /** Subtotal exento. */
  exempt: string
  /** Total ITBIS. */
  itbis: string
  total: string
}

export interface InvoiceDocument {
  typeName: string
  /** null in a draft: the sheet prints NOT_ASSIGNED_TEXT. */
  encf: string | null
  /** Only e-CF 31: a date, or NOT_ASSIGNED_TEXT in a draft. null on 32. */
  sequenceExpiry: string | null
  issuer: DocumentIssuer
  issueDate: string
  /** null when there is no client: the sheet has no buyer block. */
  buyer: DocumentBuyer | null
  lines: DocumentLine[]
  totals: DocumentTotals
  mark: string
}

const QUANTITY = new Intl.NumberFormat('en-US', { maximumFractionDigits: 2 })
const NO_AMOUNT = '—'
const EXEMPT_RATE: ItbisRateCode = 4

// Group sizes of RNC 1-01-12345-6 and cédula 001-1234567-8 (S11). A small pure copy of `formatDocument` of the
// clientes layer: that file is internal to the layer and a layer only uses the `use*` composables of another
// one (ADR 0153), and `useDocumentMask` is Vue-bound.
const DOCUMENT_GROUPS: Record<DocumentType, readonly number[]> = {
  rnc: [1, 2, 5, 1],
  cedula: [3, 7, 1],
}

function documentText(type: DocumentType, number: string): string {
  const digits = number.replace(/\D/g, '')
  const parts: string[] = []
  let start = 0
  for (const size of DOCUMENT_GROUPS[type]) {
    const part = digits.slice(start, start + size)
    if (part === '') break
    parts.push(part)
    start += size
  }
  return parts.join('-')
}

function buyerOf(
  type: DocumentType,
  number: string,
  name: string,
): DocumentBuyer {
  return {
    name,
    documentLabel: type === 'rnc' ? 'RNC' : 'Cédula',
    document: documentText(type, number),
  }
}

function issuerOf(company: IssuerData): DocumentIssuer {
  return {
    legalName: company.name,
    tradeName: company.tradeName,
    rnc: documentText('rnc', company.rnc),
    address: company.address,
    // The session schema only holds codes of Tabla III; if one were missing, the code is shown, never hidden.
    municipality:
      municipalityNameOf(company.municipality) ?? company.municipality,
    province: provinceNameOf(company.province) ?? company.province,
  }
}

function unitText(code: number | null): string {
  return code === null ? '' : (unitOfMeasureOf(code)?.name ?? '')
}

/**
 * ITBIS of one line, with the shared totals maths (ADR 0138): the tax of a sheet with that single line.
 * The DGII computes ITBIS on the taxed total of each rate (Formato p. 21), so the sum of the lines can differ
 * from "Total ITBIS" by a cent; the totals block always shows the real total.
 */
function itbisText(amountPesos: number, itbisRate: ItbisRateCode): string {
  if (itbisRate === EXEMPT_RATE) return NO_AMOUNT
  const { itbisTotalCents } = invoiceTotals([
    { unitPrice: amountPesos, quantity: 1, itbisRate },
  ])
  return moneyText(fromCents(itbisTotalCents))
}

function draftLines(source: InvoiceDocumentSource & { kind: 'draft' }) {
  return source.lines.flatMap((form): DocumentLine[] => {
    // A row that does not count in the totals (invalid numbers, no rate) is not printed either.
    const [counted] = countedLines([form], source.discountsOn)
    if (!counted) return []
    const amount = fromCents(lineAmounts(counted).amountCents)
    return [
      {
        quantity: QUANTITY.format(counted.quantity),
        exempt: counted.itbisRate === EXEMPT_RATE,
        description: form.name,
        unit: unitText(form.unitOfMeasure),
        price: moneyText(counted.unitPrice),
        itbis: itbisText(amount, counted.itbisRate),
        amount: moneyText(amount),
      },
    ]
  })
}

function draftTotals(
  source: InvoiceDocumentSource & { kind: 'draft' },
): DocumentTotals {
  const totals = invoiceTotals(countedLines(source.lines, source.discountsOn))
  return {
    taxed: moneyText(fromCents(totals.taxedTotalCents)),
    exempt: moneyText(fromCents(totals.exemptCents)),
    itbis: moneyText(fromCents(totals.itbisTotalCents)),
    total: moneyText(fromCents(totals.totalCents)),
  }
}

/** Everything the printed document shows for a draft or an emitted invoice, as text. */
export function invoiceDocument(
  source: InvoiceDocumentSource,
  company: IssuerData,
): InvoiceDocument {
  const issuer = issuerOf(company)

  if (source.kind === 'draft') {
    const { header, cliente } = source
    return {
      typeName: TYPE_NAMES[header.type],
      encf: null,
      sequenceExpiry: header.type === 31 ? NOT_ASSIGNED_TEXT : null,
      issuer,
      issueDate: dateText(header.issueDate),
      buyer: cliente
        ? buyerOf(
            cliente.documentType,
            cliente.documentNumber,
            cliente.businessName,
          )
        : null,
      lines: draftLines(source),
      totals: draftTotals(source),
      mark: DRAFT_MARK,
    }
  }

  const { invoice } = source
  const { buyer, totals } = invoice
  return {
    typeName: TYPE_NAMES[invoice.type],
    encf: invoice.encf,
    sequenceExpiry: invoice.sequenceExpiresOn
      ? dateText(invoice.sequenceExpiresOn)
      : null,
    issuer,
    issueDate: dateText(invoice.issueDate),
    buyer: buyer
      ? buyerOf(buyer.documentType, buyer.documentNumber, buyer.businessName)
      : null,
    lines: invoice.lines.map((line) => ({
      quantity: QUANTITY.format(line.quantity),
      exempt: line.itbisRate === EXEMPT_RATE,
      description: line.name,
      unit: unitText(line.unitOfMeasure),
      price: moneyText(line.unitPrice),
      itbis: itbisText(line.amount, line.itbisRate),
      amount: moneyText(line.amount),
    })),
    totals: {
      taxed: moneyText(totals.taxedTotal),
      exempt: moneyText(totals.exempt),
      itbis: moneyText(totals.itbisTotal),
      total: moneyText(totals.total),
    },
    mark: EMITTED_MARK,
  }
}
