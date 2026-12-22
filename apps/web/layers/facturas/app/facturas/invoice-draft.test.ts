// The invoice draft (S12, S13; ADRs 0146–0148, 0150, 0157): kept in the browser, one per user, and summed
// up in the "Tienes una factura sin emitir" modal. The storage is a small fake, so each rule is tested alone.
import type { Cliente } from '@ecf/shared'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { emptyInvoiceForm } from './invoice-form'
import { emptyLine } from './invoice-lines'
import type { LineForm } from './invoice-lines'
import {
  browserStorage,
  draftKey,
  draftSummary,
  hasChanges,
  readDraft,
  removeDraft,
  writeDraft,
} from './invoice-draft'
import type { DraftStorage, InvoiceDraft } from './invoice-draft'

const TODAY = '2026-12-04'
const EMAIL = 'demo@facturard.do'
const CLIENTE_ID = '00000000-0000-4000-9000-000000000001'

function fakeStorage(
  initial: Record<string, string> = {},
): DraftStorage & { items: Map<string, string> } {
  const items = new Map(Object.entries(initial))
  return {
    items,
    getItem: (key) => items.get(key) ?? null,
    setItem: (key, value) => {
      items.set(key, value)
    },
    removeItem: (key) => {
      items.delete(key)
    },
  }
}

function typedLine(overrides: Partial<LineForm> = {}): LineForm {
  return {
    ...emptyLine('l1'),
    name: 'Soporte técnico por hora',
    quantityText: '1.5',
    priceText: '4,000.00',
    itbisRate: 1,
    ...overrides,
  }
}

function draft(overrides: Partial<InvoiceDraft> = {}): InvoiceDraft {
  return {
    savedAt: '2026-12-03T20:15:00.000Z',
    header: { ...emptyInvoiceForm(TODAY), clienteId: CLIENTE_ID },
    lines: [typedLine()],
    discountsOn: false,
    ...overrides,
  }
}

describe('draftKey', () => {
  it('is one key per user, by the email of the session (ADR 0157)', () => {
    expect(draftKey(EMAIL)).toBe('ecf:factura-borrador:demo@facturard.do')
    expect(draftKey('otra@facturard.do')).not.toBe(draftKey(EMAIL))
  })
})

describe('writeDraft, readDraft and removeDraft', () => {
  it('keeps the draft of a user and gives it back as it was saved', () => {
    const storage = fakeStorage()
    writeDraft(storage, EMAIL, draft())
    expect(readDraft(storage, EMAIL)).toEqual(draft())
  })

  it('keeps the unit of measure of a line (ADR 0210)', () => {
    const storage = fakeStorage()
    const withUnit = draft({ lines: [typedLine({ unitOfMeasure: 19 })] })
    writeDraft(storage, EMAIL, withUnit)
    expect(readDraft(storage, EMAIL)?.lines[0]?.unitOfMeasure).toBe(19)
  })

  it('loads a draft saved before lines had a unit of measure, as null', () => {
    const storage = fakeStorage()
    writeDraft(storage, EMAIL, draft())
    const saved = JSON.parse(storage.items.get(draftKey(EMAIL))!)
    delete saved.lines[0].unitOfMeasure
    storage.items.set(draftKey(EMAIL), JSON.stringify(saved))
    expect(readDraft(storage, EMAIL)?.lines[0]?.unitOfMeasure).toBeNull()
  })

  it('does not show the draft of one user to another (ADR 0147)', () => {
    const storage = fakeStorage()
    writeDraft(storage, EMAIL, draft())
    expect(readDraft(storage, 'otra@facturard.do')).toBeNull()
  })

  it('removeDraft deletes it', () => {
    const storage = fakeStorage()
    writeDraft(storage, EMAIL, draft())
    removeDraft(storage, EMAIL)
    expect(readDraft(storage, EMAIL)).toBeNull()
  })

  it('treats a saved value that is not a valid draft as no draft, and deletes it', () => {
    const storage = fakeStorage({ [draftKey(EMAIL)]: '{"header": "roto"' })
    expect(readDraft(storage, EMAIL)).toBeNull()
    expect(storage.items.size).toBe(0)
  })

  it('does not fail when the browser refuses to read or delete (site data blocked): there is just no draft', () => {
    const blocked: DraftStorage = {
      getItem: () => {
        throw new Error('SecurityError')
      },
      setItem: () => {
        throw new Error('SecurityError')
      },
      removeItem: () => {
        throw new Error('SecurityError')
      },
    }
    expect(readDraft(blocked, EMAIL)).toBeNull()
    expect(() => removeDraft(blocked, EMAIL)).not.toThrow()
  })

  it('does not fail when the browser refuses to save (full storage): the form keeps working', () => {
    const storage: DraftStorage = {
      ...fakeStorage(),
      setItem: () => {
        throw new Error('QuotaExceededError')
      },
    }
    expect(() => writeDraft(storage, EMAIL, draft())).not.toThrow()
  })
})

describe('hasChanges', () => {
  const fresh = () => ({
    header: emptyInvoiceForm(TODAY),
    lines: [emptyLine('a')],
    discountsOn: false,
  })

  it('a new invoice, untouched, has no changes (no draft and no modal)', () => {
    const { header, lines, discountsOn } = fresh()
    expect(hasChanges(header, lines, discountsOn, TODAY)).toBe(false)
  })

  it('choosing a client, typing in a line or turning discounts on are changes', () => {
    const { header, lines } = fresh()
    expect(
      hasChanges({ ...header, clienteId: CLIENTE_ID }, lines, false, TODAY),
    ).toBe(true)
    expect(hasChanges(header, [typedLine()], false, TODAY)).toBe(true)
    expect(hasChanges(header, lines, true, TODAY)).toBe(true)
  })

  it('adding an empty line is a change; the row key alone is not', () => {
    const { header } = fresh()
    expect(
      hasChanges(header, [emptyLine('a'), emptyLine('b')], false, TODAY),
    ).toBe(true)
    expect(hasChanges(header, [emptyLine('otra-clave')], false, TODAY)).toBe(
      false,
    )
  })
})

describe('draftSummary ("Tienes una factura sin emitir", ADR 0150)', () => {
  const clientes = [
    { id: CLIENTE_ID, businessName: 'Ferretería El Progreso SRL' },
  ] as Cliente[]

  it('says when it was saved, the type and client, and how many lines with which total', () => {
    const summary = draftSummary(
      draft({
        lines: [typedLine(), typedLine({ key: 'l2', priceText: '1,000' })],
      }),
      clientes,
    )
    expect(summary.savedAt).toMatch(/^3\/12\/2026, 4:15\sp\.\sm\.$/)
    expect(summary.typeAndClient).toBe('31 · Ferretería El Progreso SRL')
    // (6,000 + 1,500) + 18 % ITBIS = 8,850.00
    expect(summary.linesAndTotal).toBe('2 líneas · RD$ 8,850.00')
  })

  it('one line in singular, and "Sin cliente" when the draft has none or the client no longer exists', () => {
    const noClient = draftSummary(
      draft({ header: emptyInvoiceForm(TODAY) }),
      clientes,
    )
    expect(noClient.typeAndClient).toBe('31 · Sin cliente')
    expect(noClient.linesAndTotal).toBe('1 línea · RD$ 7,080.00')
    expect(draftSummary(draft(), []).typeAndClient).toBe('31 · Sin cliente')
  })
})

describe('browserStorage', () => {
  afterEach(() => {
    vi.unstubAllGlobals()
  })

  it('gives a storage with no draft when the browser refuses `localStorage` itself (SecurityError)', () => {
    vi.stubGlobal('window', {
      get localStorage(): Storage {
        throw new Error('SecurityError')
      },
    })
    const storage = browserStorage()
    expect(() => writeDraft(storage, EMAIL, draft())).not.toThrow()
    expect(readDraft(storage, EMAIL)).toBeNull()
  })
})
