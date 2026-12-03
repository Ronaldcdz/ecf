/**
 * What the services list shows (S12, S14; texts from the approved design, T2 canvas v108).
 * Pure functions, so these tests need no browser.
 */
import { describe, expect, it } from 'vitest'
import type { Servicio } from '@ecf/shared'
import {
  descriptionText,
  filterServicios,
  hasActiveSearch,
  itemTypeLabel,
  listCountText,
  priceText,
  rateLabel,
} from './servicios-view'

const make = (
  n: number,
  name: string,
  description: string | null = null,
): Servicio => ({
  id: `00000000-0000-4000-9000-${String(n).padStart(12, '0')}`,
  name,
  itemType: 'servicio',
  unitPrice: 1000,
  itbisRate: 1,
  description,
  unitOfMeasure: null,
})

const list = [
  make(
    1,
    'Consultoría contable por hora',
    'Revisión de libros y asesoría fiscal.',
  ),
  make(2, 'Diseño de logotipo', 'Incluye tres propuestas.'),
  make(3, 'Huevos', null),
]

describe('filterServicios: the search matches name and description (S12, ADR 0130)', () => {
  it('gives every service, in the same order, when the search is empty or blank', () => {
    expect(filterServicios(list, '')).toEqual(list)
    expect(filterServicios(list, '   ')).toEqual(list)
  })

  it('matches a piece of the name', () => {
    expect(filterServicios(list, 'logo').map((s) => s.name)).toEqual([
      'Diseño de logotipo',
    ])
  })

  it('matches a word of the description', () => {
    expect(filterServicios(list, 'fiscal').map((s) => s.name)).toEqual([
      'Consultoría contable por hora',
    ])
  })

  it('ignores case and accents, both ways: "CONSULTORIA" finds "Consultoría", "diseno" finds "Diseño"', () => {
    expect(filterServicios(list, 'CONSULTORIA')).toHaveLength(1)
    expect(filterServicios(list, 'diseno')).toHaveLength(1)
    expect(filterServicios(list, 'revisión')).toHaveLength(1)
  })

  it('needs every word, in any order, and the words may be split between name and description', () => {
    expect(filterServicios(list, 'hora consultoria')).toHaveLength(1)
    expect(filterServicios(list, 'logotipo propuestas')).toHaveLength(1)
    expect(filterServicios(list, 'logotipo fiscal')).toHaveLength(0)
  })

  it('works with a service that has no description', () => {
    expect(filterServicios(list, 'huevos').map((s) => s.name)).toEqual([
      'Huevos',
    ])
  })

  it('gives an empty list when nothing matches, and does not change the list it receives', () => {
    const copy = [...list]
    expect(filterServicios(list, 'plomería')).toEqual([])
    expect(list).toEqual(copy)
  })
})

describe('hasActiveSearch', () => {
  it('is true only when the search has something besides spaces', () => {
    expect(hasActiveSearch('')).toBe(false)
    expect(hasActiveSearch('  ')).toBe(false)
    expect(hasActiveSearch('logo')).toBe(true)
  })
})

describe('listCountText (design T2)', () => {
  it.each([
    [20, 20, '20 servicios'],
    [1, 1, '1 servicio'],
    [2, 20, '2 de 20 servicios'],
    [1, 20, '1 de 20 servicios'],
  ])('%d shown of %d gives "%s"', (shown, total, text) => {
    expect(listCountText(shown, total)).toBe(text)
  })
})

describe('priceText: the price without ITBIS, as the design writes it (ADR 0133)', () => {
  it.each([
    [4000, 'RD$4,000.00'],
    [850.5, 'RD$850.50'],
    [48.75, 'RD$48.75'],
    [0, 'RD$0.00'],
    [999_999_999.99, 'RD$999,999,999.99'],
  ])('%d is shown as %s', (price, text) => {
    expect(priceText(price)).toBe(text)
  })
})

describe('itemTypeLabel and rateLabel (ADRs 0121, 0123)', () => {
  it('writes bien o servicio with a capital letter', () => {
    expect(itemTypeLabel('servicio')).toBe('Servicio')
    expect(itemTypeLabel('bien')).toBe('Bien')
  })

  it('writes the rate from its DGII code, so 0 % and Exento stay different', () => {
    expect(rateLabel(1)).toBe('18 %')
    expect(rateLabel(2)).toBe('16 %')
    expect(rateLabel(3)).toBe('0 %')
    expect(rateLabel(4)).toBe('Exento')
  })
})

describe('descriptionText: the gray second line under the name (ADR 0134)', () => {
  it('shows the description, or "—" when there is none, like the design', () => {
    expect(descriptionText('Incluye tres propuestas.')).toBe(
      'Incluye tres propuestas.',
    )
    expect(descriptionText(null)).toBe('—')
  })
})
