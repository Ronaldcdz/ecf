import { describe, expect, it } from 'vitest'
import { INVOICE_STATUSES } from './estado'

describe('INVOICE_STATUSES', () => {
  it('lists the four DGII states with their full names (informe técnico p. 15)', () => {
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
