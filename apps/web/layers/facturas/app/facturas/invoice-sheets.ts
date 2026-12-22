// The printed document split into sheets (S10), as pure data so Vitest checks it. The component only renders it.
// Rules: ADR 0209 (10 lines per sheet), ADR 0206 (the full header repeats on every sheet; Informe técnico
// e-CF p. 29, note 41), ADR 0204 (totals and the QR box only on the last sheet).
import type {
  DocumentLine,
  DocumentTotals,
  InvoiceDocument,
} from './invoice-document'

export const LINES_PER_SHEET = 10

/** Everything of the document that is not a line or a total: it prints on every sheet. */
export type SheetHeader = Omit<InvoiceDocument, 'lines' | 'totals'>

export interface DocumentSheet {
  /** "Página N de M". */
  pageText: string
  header: SheetHeader
  lines: DocumentLine[]
  /** The last sheet shows the totals; the others have none. */
  totals: DocumentTotals | null
  /** The last sheet also shows the QR box (S9). */
  isLast: boolean
  /** "Continúa en la página N" under the lines of every sheet but the last (board 01); null on the last. */
  continuesText: string | null
  /** Issuer razón social and RNC, at the foot of every sheet (board 01). */
  footerText: string
}

/** A document with no lines still prints one sheet, with its totals. */
export function paginateDocument(document: InvoiceDocument): DocumentSheet[] {
  const { lines, totals, ...header } = document
  const count = Math.max(1, Math.ceil(lines.length / LINES_PER_SHEET))
  const footerText = `${header.issuer.legalName} · RNC ${header.issuer.rnc}`

  return Array.from({ length: count }, (_, index) => {
    const isLast = index === count - 1
    return {
      pageText: `Página ${index + 1} de ${count}`,
      header,
      lines: lines.slice(
        index * LINES_PER_SHEET,
        (index + 1) * LINES_PER_SHEET,
      ),
      totals: isLast ? totals : null,
      isLast,
      continuesText: isLast ? null : `Continúa en la página ${index + 2}`,
      footerText,
    }
  })
}
