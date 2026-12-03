/**
 * How the list in the browser changes after a save, with no second call to the API
 * (as in clientes, ADR 0117; order S12).
 */
import { describe, expect, it } from 'vitest'
import type { Servicio } from '@ecf/shared'
import { upsertServicio } from './servicios-list'

const make = (n: number, name: string): Servicio => ({
  id: `00000000-0000-4000-9000-${String(n).padStart(12, '0')}`,
  name,
  itemType: 'servicio',
  unitPrice: 1000,
  itbisRate: 1,
  description: null,
  unitOfMeasure: null,
})

const names = (list: readonly Servicio[]) => list.map((s) => s.name)

describe('upsertServicio', () => {
  const list = [make(1, 'Alfa'), make(2, 'Beta'), make(3, 'Gamma')]

  it('adds a new service and keeps the A to Z order', () => {
    const result = upsertServicio(list, make(4, 'Beta Dos'))
    expect(names(result)).toEqual(['Alfa', 'Beta', 'Beta Dos', 'Gamma'])
  })

  it('replaces the service with the same id, without a duplicate', () => {
    const result = upsertServicio(list, {
      ...make(2, 'Beta'),
      unitPrice: 3000,
    })
    expect(result).toHaveLength(3)
    expect(result.find((s) => s.id === make(2, '').id)?.unitPrice).toBe(3000)
  })

  it('moves an edited service to its new place when its name changes', () => {
    const result = upsertServicio(list, make(1, 'Zeta'))
    expect(names(result)).toEqual(['Beta', 'Gamma', 'Zeta'])
  })

  it('does not change the list it receives', () => {
    upsertServicio(list, make(4, 'Aaa'))
    expect(names(list)).toEqual(['Alfa', 'Beta', 'Gamma'])
  })

  it('works with an empty list', () => {
    expect(names(upsertServicio([], make(1, 'Alfa')))).toEqual(['Alfa'])
  })
})
