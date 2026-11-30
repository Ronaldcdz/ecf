/**
 * How the list in the browser changes after a save, with no second call to the API
 * (ADR 0117, S14).
 */
import { describe, expect, it } from 'vitest'
import type { Cliente } from '@ecf/shared'
import { upsertCliente } from './clientes-list'

const make = (n: number, businessName: string): Cliente => ({
  id: `00000000-0000-4000-8000-${String(n).padStart(12, '0')}`,
  documentType: 'rnc',
  documentNumber: `10112345${n}`,
  businessName,
  email: null,
  address: null,
  province: null,
  municipality: null,
})

const names = (list: readonly Cliente[]) => list.map((c) => c.businessName)

describe('upsertCliente', () => {
  const list = [make(1, 'Alfa'), make(2, 'Beta'), make(3, 'Gamma')]

  it('adds a new client and keeps the A to Z order', () => {
    const result = upsertCliente(list, make(4, 'Beta Dos'))
    expect(names(result)).toEqual(['Alfa', 'Beta', 'Beta Dos', 'Gamma'])
  })

  it('replaces the client with the same id, without a copy', () => {
    const result = upsertCliente(list, {
      ...make(2, 'Beta'),
      email: 'a@b.ejemplo',
    })
    expect(result).toHaveLength(3)
    expect(result.find((c) => c.id === make(2, '').id)?.email).toBe(
      'a@b.ejemplo',
    )
  })

  it('moves an edited client to its new place when its razón social changes', () => {
    const result = upsertCliente(list, make(1, 'Zeta'))
    expect(names(result)).toEqual(['Beta', 'Gamma', 'Zeta'])
  })

  it('does not change the list it receives', () => {
    upsertCliente(list, make(4, 'Aaa'))
    expect(names(list)).toEqual(['Alfa', 'Beta', 'Gamma'])
  })

  it('works with an empty list', () => {
    expect(names(upsertCliente([], make(1, 'Alfa')))).toEqual(['Alfa'])
  })
})
