/**
 * The sample invoices the mock starts with (odd/tasks/listado-de-facturas.md S14; ADR 0173).
 */
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { INVOICE_STATUSES, invoiceInputSchema } from '@ecf/shared'
import { daysBefore, facturasSeed } from './facturas-seed'

const TODAY = '2026-12-09'

beforeEach(() => {
  vi.useFakeTimers()
  vi.setSystemTime(new Date('2026-12-09T14:00:00Z'))
})
afterEach(() => vi.useRealTimers())

describe('daysBefore', () => {
  it('counts back across months and years', () => {
    expect(daysBefore('2026-12-09', 0)).toBe('2026-12-09')
    expect(daysBefore('2026-12-09', 9)).toBe('2026-11-30')
    expect(daysBefore('2027-01-05', 10)).toBe('2026-12-26')
    expect(daysBefore('2028-03-01', 1)).toBe('2028-02-29')
  })
})

describe('facturasSeed (S14)', () => {
  const seed = facturasSeed(TODAY)

  it('has 25 invoices', () => {
    expect(seed).toHaveLength(25)
  })

  // On Vercel the server restarts often: a link to a sample invoice must keep working (ADR 0215).
  it('gives each invoice its own id, the same one on every start and every day', () => {
    const ids = seed.map(({ id }) => id)
    expect(ids[0]).toBe('00000000-0000-4000-8000-000000000001')
    expect(ids[24]).toBe('00000000-0000-4000-8000-000000000025')
    expect(new Set(ids).size).toBe(25)
    expect(facturasSeed('2027-01-31').map(({ id }) => id)).toEqual(ids)
  })

  it('every invoice passes the same schema as an invoice typed in "Nueva factura"', () => {
    for (const { input } of seed) {
      expect(invoiceInputSchema.safeParse(input).success).toBe(true)
    }
  })

  it('covers both e-CF types and the four DGII estados', () => {
    expect(new Set(seed.map(({ input }) => input.type))).toEqual(
      new Set([31, 32]),
    )
    expect(new Set(seed.map(({ status }) => status))).toEqual(
      new Set(INVOICE_STATUSES.map((status) => status.code)),
    )
  })

  it('uses several clients, and some e-CF 32 have none', () => {
    const clientes = seed.map(({ input }) => input.clienteId)
    expect(new Set(clientes.filter(Boolean)).size).toBeGreaterThanOrEqual(5)
    expect(clientes).toContain(null)
  })

  it('dates are relative to today, never in the future, and today has invoices', () => {
    const dates = seed.map(({ input }) => input.issueDate)
    expect(dates.every((date) => date <= TODAY)).toBe(true)
    expect(dates).toContain(TODAY)
  })

  // The "Mes pasado" shortcut must find something whatever the day the server starts (S7).
  it.each(['2026-12-09', '2027-01-31', '2027-03-01'])(
    'starting on %s, some invoices fall in the previous month',
    (today) => {
      const previousMonth = daysBefore(`${today.slice(0, 7)}-01`, 1).slice(0, 7)
      const dates = facturasSeed(today).map(({ input }) => input.issueDate)
      expect(dates.some((date) => date.startsWith(previousMonth))).toBe(true)
    },
  )

  // Invented sample texts, not DGII codes (ADR 0182).
  it('gives messages only to the rejected and conditionally accepted invoices', () => {
    for (const { status, messages = [] } of seed) {
      const hasReason =
        status === 'rechazado' || status === 'aceptado-condicional'
      expect(messages.length > 0).toBe(hasReason)
      expect(
        messages.every((m) => m.value.startsWith('Mensaje de ejemplo')),
      ).toBe(true)
    }
  })
})
