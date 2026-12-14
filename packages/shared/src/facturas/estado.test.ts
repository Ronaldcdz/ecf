import { describe, expect, it } from 'vitest'
import { INVOICE_STATUSES, invoiceStatusSchema } from './estado'

describe('INVOICE_STATUSES', () => {
  it('lists the four DGII states with their full names (informe técnico p. 16)', () => {
    expect(INVOICE_STATUSES.map((status) => status.dgiiName)).toEqual([
      'e-CF aceptado',
      'e-CF aceptado condicional',
      'e-CF rechazado',
      'e-CF en proceso',
    ])
  })

  it('shows the names without the "e-CF" prefix (ADR 0176)', () => {
    expect(INVOICE_STATUSES.map((status) => status.label)).toEqual([
      'Aceptado',
      'Aceptado condicional',
      'Rechazado',
      'En proceso',
    ])
  })

  it('uses codes that fit in a URL, as the estado filter sends them (ADR 0165)', () => {
    expect(INVOICE_STATUSES.map((status) => status.code)).toEqual([
      'aceptado',
      'aceptado-condicional',
      'rechazado',
      'en-proceso',
    ])
  })
})

// The answer of `GET /api/facturas/:id/estado` (ADR 0190), shaped after the DGII's "Consulta de resultado
// e-CF" (descripcion-tecnica-servicios-dgii.pdf pp. 22-25), with English names (ADR 0194).
describe('invoiceStatusSchema', () => {
  const rejected = {
    status: 'rechazado',
    messages: [{ code: 1, value: 'Mensaje de ejemplo' }],
    sequenceUsed: false,
  }

  it('accepts an estado with its DGII messages', () => {
    expect(invoiceStatusSchema.parse(rejected)).toEqual(rejected)
  })

  it('accepts an estado without messages', () => {
    const accepted = { status: 'aceptado', messages: [], sequenceUsed: true }

    expect(invoiceStatusSchema.parse(accepted)).toEqual(accepted)
  })

  it('keeps only the three fields', () => {
    expect(
      invoiceStatusSchema.parse({ ...rejected, encf: 'E310000000001' }),
    ).toEqual(rejected)
  })

  it.each(['status', 'messages', 'sequenceUsed'] as const)(
    'requires %s',
    (field) => {
      const answer: Record<string, unknown> = { ...rejected }
      delete answer[field]

      expect(invoiceStatusSchema.safeParse(answer).success).toBe(false)
    },
  )

  it('rejects an estado that is not one of the four', () => {
    const answer = { ...rejected, status: 'no-encontrado' }

    expect(invoiceStatusSchema.safeParse(answer).success).toBe(false)
  })

  it.each([
    ['a code that is not an integer', { code: 1.5, value: 'x' }],
    ['a message without text', { code: 1 }],
  ])('rejects %s', (_case, message) => {
    const answer = { ...rejected, messages: [message] }

    expect(invoiceStatusSchema.safeParse(answer).success).toBe(false)
  })
})
