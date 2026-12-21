// The "Nueva factura" draft (S12, S13): saved in the browser while the user types (ADR 0146), one per user
// by the email of the session (ADRs 0147, 0157), and summed up before it is restored (ADRs 0148, 0150).
// The storage is passed in, so tests use a small fake instead of `localStorage`.
import { fromCents, invoiceDraftSchema, invoiceTotals } from '@ecf/shared'
import type { Cliente } from '@ecf/shared'
import { emptyInvoiceForm } from './invoice-form'
import type { InvoiceFormState } from './invoice-form'
import { countedLines, emptyLine, moneyText } from './invoice-lines'
import type { LineForm } from './invoice-lines'

export interface InvoiceDraft {
  /** ISO date and time of the last save. */
  savedAt: string
  header: InvoiceFormState
  lines: LineForm[]
  discountsOn: boolean
}

export type DraftStorage = Pick<Storage, 'getItem' | 'setItem' | 'removeItem'>

// Used when the browser refuses the storage itself (site data blocked): no draft, and the form keeps working.
const NO_STORAGE: DraftStorage = {
  getItem: () => null,
  setItem: () => {},
  removeItem: () => {},
}

/** The browser's `localStorage`; reading the property can throw (SecurityError), so it is asked for here. */
export function browserStorage(): DraftStorage {
  try {
    return window.localStorage
  } catch {
    return NO_STORAGE
  }
}

export function draftKey(email: string): string {
  return `ecf:factura-borrador:${email}`
}

/** The saved draft of that user, or null. A value that is not a valid draft is deleted. */
export function readDraft(
  storage: DraftStorage,
  email: string,
): InvoiceDraft | null {
  let saved: string | null
  try {
    saved = storage.getItem(draftKey(email))
  } catch {
    return null
  }
  if (saved === null) return null
  let value: unknown
  try {
    value = JSON.parse(saved)
  } catch {
    value = null
  }
  const draft = invoiceDraftSchema.safeParse(value)
  if (!draft.success) {
    removeDraft(storage, email)
    return null
  }
  // JSON drops a rate not chosen yet; the editor's row always has the key, even when it is undefined.
  const { lines, ...rest } = draft.data
  return {
    ...rest,
    lines: lines.map((line) => ({
      ...line,
      itbisRate: line.itbisRate,
    })),
  }
}

export function writeDraft(
  storage: DraftStorage,
  email: string,
  draft: InvoiceDraft,
): void {
  try {
    storage.setItem(draftKey(email), JSON.stringify(draft))
  } catch {
    // The browser can refuse (full storage, private mode). The draft is a convenience: the form keeps working.
  }
}

export function removeDraft(storage: DraftStorage, email: string): void {
  try {
    storage.removeItem(draftKey(email))
  } catch {
    // Nothing to do: a browser that refuses the storage keeps no draft either.
  }
}

/** A line without its row key, to compare what the user typed. */
function typed({ key: _key, ...line }: LineForm) {
  return line
}

/**
 * Whether the form differs from a new invoice: only then there is something to save, and leaving asks first.
 * A new invoice is the empty header of today with one empty line and no discounts.
 */
export function hasChanges(
  header: InvoiceFormState,
  lines: readonly LineForm[],
  discountsOn: boolean,
  today: string,
): boolean {
  if (discountsOn || lines.length !== 1) return true
  const sameHeader =
    JSON.stringify(header) === JSON.stringify(emptyInvoiceForm(today))
  const sameLine =
    JSON.stringify(typed(lines[0]!)) === JSON.stringify(typed(emptyLine('')))
  return !(sameHeader && sameLine)
}

const SAVED_AT = new Intl.DateTimeFormat('es-DO', {
  day: 'numeric',
  month: 'numeric',
  year: 'numeric',
  hour: 'numeric',
  minute: '2-digit',
  timeZone: 'America/Santo_Domingo',
})

/** The three rows of the "Tienes una factura sin emitir" modal (ADR 0150). */
export function draftSummary(
  draft: InvoiceDraft,
  clientes: readonly Cliente[],
) {
  const cliente = clientes.find((c) => c.id === draft.header.clienteId)
  const { totalCents } = invoiceTotals(
    countedLines(draft.lines, draft.discountsOn),
  )
  const count = draft.lines.length
  return {
    savedAt: SAVED_AT.format(new Date(draft.savedAt)),
    typeAndClient: `${draft.header.type} · ${cliente?.businessName ?? 'Sin cliente'}`,
    linesAndTotal: `${count} ${count === 1 ? 'línea' : 'líneas'} · RD$ ${moneyText(fromCents(totalCents))}`,
  }
}
