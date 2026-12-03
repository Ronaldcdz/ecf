/**
 * What the list page shows: search and filter in the browser (S7, ADR 0088, 0089, 0103),
 * the count text, and the labels of each column (S14, ADR 0099). The texts come from the
 * approved design (T2, canvas v105).
 */
import { describe, expect, it } from 'vitest'
import type { Cliente } from '@ecf/shared'
import {
  ALL_PROVINCES,
  documentText,
  documentTypeLabel,
  filterClientes,
  filterProvinceItems,
  hasActiveFilters,
  listCountText,
  provinceItems,
  provinceName,
} from './clientes-view'

const make = (n: number, fields: Partial<Cliente>): Cliente => ({
  id: `00000000-0000-4000-8000-${String(n).padStart(12, '0')}`,
  documentType: 'rnc',
  documentNumber: '101123456',
  businessName: 'Sin nombre',
  email: null,
  address: null,
  province: null,
  municipality: null,
  ...fields,
})

const list: Cliente[] = [
  make(1, {
    businessName: 'Ferretería El Progreso SRL',
    documentNumber: '101123456',
    email: 'compras@progreso.ejemplo',
    province: '320000',
  }),
  make(2, {
    businessName: 'José Manuel Peña Rosario',
    documentType: 'cedula',
    documentNumber: '03104589216',
    email: 'jmpena@correo.ejemplo',
    province: '250000',
  }),
  make(3, {
    businessName: 'Clínica Dental Sonrisa SRL',
    documentNumber: '130915623',
    email: null,
    province: '250000',
  }),
  make(4, {
    businessName: 'Panadería La Espiga SRL',
    documentNumber: '101888999',
  }),
]

const names = (clientes: readonly Cliente[]) =>
  clientes.map((c) => c.businessName)
const none = { search: '', province: ALL_PROVINCES }

describe('filterClientes: no filters', () => {
  it('gives every client when the search is empty and the province is "all"', () => {
    expect(filterClientes(list, none)).toEqual(list)
  })

  it('treats a search of only spaces as empty', () => {
    expect(filterClientes(list, { ...none, search: '   ' })).toEqual(list)
  })

  it('does not change the list it receives', () => {
    const copy = [...list]
    filterClientes(list, { search: 'xyz', province: '250000' })
    expect(list).toEqual(copy)
  })
})

describe('filterClientes: text search matches razón social, document and email (S7, ADR 0089)', () => {
  it('matches part of the razón social', () => {
    expect(
      names(filterClientes(list, { ...none, search: 'progreso' })),
    ).toEqual(['Ferretería El Progreso SRL'])
  })

  it('ignores case and accents, in the search and in the data', () => {
    expect(
      names(filterClientes(list, { ...none, search: 'JOSE pena' })),
    ).toEqual(['José Manuel Peña Rosario'])
    expect(names(filterClientes(list, { ...none, search: 'clínica' }))).toEqual(
      ['Clínica Dental Sonrisa SRL'],
    )
    expect(names(filterClientes(list, { ...none, search: 'clinica' }))).toEqual(
      ['Clínica Dental Sonrisa SRL'],
    )
  })

  it('needs every word of the search, in any order', () => {
    expect(
      names(filterClientes(list, { ...none, search: 'pena jose' })),
    ).toEqual(['José Manuel Peña Rosario'])
    expect(filterClientes(list, { ...none, search: 'jose gomez' })).toEqual([])
  })

  it('matches the document typed as digits', () => {
    expect(names(filterClientes(list, { ...none, search: '130915' }))).toEqual([
      'Clínica Dental Sonrisa SRL',
    ])
  })

  it('matches the document typed with dashes, as the list shows it', () => {
    expect(
      names(filterClientes(list, { ...none, search: '1-30-91562-3' })),
    ).toEqual(['Clínica Dental Sonrisa SRL'])
    expect(
      names(filterClientes(list, { ...none, search: '031-0458' })),
    ).toEqual(['José Manuel Peña Rosario'])
  })

  it('matches the email', () => {
    expect(names(filterClientes(list, { ...none, search: 'jmpena@' }))).toEqual(
      ['José Manuel Peña Rosario'],
    )
  })

  it('does not fail on a client with no email', () => {
    expect(filterClientes(list, { ...none, search: 'zzz' })).toEqual([])
  })

  it('does not search the provincia as text: the province is a filter (ADR 0089)', () => {
    expect(filterClientes(list, { ...none, search: 'Santiago' })).toEqual([])
  })

  it('a search with letters does not match every document (it has no digits to compare)', () => {
    expect(filterClientes(list, { ...none, search: 'abc' })).toEqual([])
  })

  it('uses the document digits only when the search looks like a document (digits and dashes)', () => {
    // "sonrisa 130915" is text: it must not match the client through its document digits.
    expect(filterClientes(list, { ...none, search: 'sonrisa 130915' })).toEqual(
      [],
    )
  })

  it('removes the spaces around the search', () => {
    expect(
      names(filterClientes(list, { ...none, search: '  progreso ' })),
    ).toEqual(['Ferretería El Progreso SRL'])
  })
})

describe('filterClientes: provincia filter (ADR 0103)', () => {
  it('keeps only the clients of that provincia', () => {
    expect(
      names(filterClientes(list, { ...none, province: '250000' })),
    ).toEqual(['José Manuel Peña Rosario', 'Clínica Dental Sonrisa SRL'])
  })

  it('leaves out the clients with no provincia', () => {
    const result = filterClientes(list, { ...none, province: '320000' })
    expect(names(result)).toEqual(['Ferretería El Progreso SRL'])
  })

  it('combines with the text search', () => {
    expect(
      names(filterClientes(list, { search: 'clinica', province: '250000' })),
    ).toEqual(['Clínica Dental Sonrisa SRL'])
    expect(
      filterClientes(list, { search: 'clinica', province: '320000' }),
    ).toEqual([])
  })
})

describe('hasActiveFilters', () => {
  it('is false with an empty search and all provincias', () => {
    expect(hasActiveFilters(none)).toBe(false)
    expect(hasActiveFilters({ search: '  ', province: ALL_PROVINCES })).toBe(
      false,
    )
  })

  it('is true with a search or a provincia', () => {
    expect(hasActiveFilters({ search: 'a', province: ALL_PROVINCES })).toBe(
      true,
    )
    expect(hasActiveFilters({ search: '', province: '250000' })).toBe(true)
  })
})

describe('listCountText', () => {
  it('says how many clients there are', () => {
    expect(listCountText(20, 20)).toBe('20 clientes')
    expect(listCountText(0, 0)).toBe('0 clientes')
  })

  it('says "N de M" when a filter hides some', () => {
    expect(listCountText(2, 20)).toBe('2 de 20 clientes')
    expect(listCountText(0, 20)).toBe('0 de 20 clientes')
  })

  it('uses the singular for one client', () => {
    expect(listCountText(1, 1)).toBe('1 cliente')
    expect(listCountText(1, 20)).toBe('1 de 20 clientes')
    expect(listCountText(0, 1)).toBe('0 de 1 cliente')
  })
})

describe('column labels (S14)', () => {
  it('shows the document with its dashes, as the mask does', () => {
    expect(documentText(list[0]!)).toBe('1-01-12345-6')
    expect(documentText(list[1]!)).toBe('031-0458921-6')
  })

  it('names the document type', () => {
    expect(documentTypeLabel('rnc')).toBe('RNC')
    expect(documentTypeLabel('cedula')).toBe('Cédula')
  })

  it('gives the name of a provincia, and null when there is none', () => {
    expect(provinceName('320000')).toBe('Santo Domingo')
    expect(provinceName('010000')).toBe('Distrito Nacional')
    expect(provinceName(null)).toBeNull()
    expect(provinceName('999900')).toBeNull()
  })
})

describe('provinceItems: the filter list (ADR 0103)', () => {
  const items = provinceItems()

  it('starts with "Todas las provincias" and then the 32 provincias of Tabla III', () => {
    expect(items).toHaveLength(33)
    expect(items[0]).toEqual({
      label: 'Todas las provincias',
      value: ALL_PROVINCES,
    })
    expect(items[1]).toEqual({ label: 'Distrito Nacional', value: '010000' })
  })

  it('does not use the "all" value for any provincia', () => {
    expect(items.slice(1).every((item) => item.value !== ALL_PROVINCES)).toBe(
      true,
    )
  })
})

describe('filterProvinceItems: what the provincia list shows while the user types (ADR 0103)', () => {
  const labels = (term: string) =>
    filterProvinceItems(term).map((item) => item.label)

  it('shows everything when nothing is typed', () => {
    expect(filterProvinceItems('')).toEqual(provinceItems())
    expect(filterProvinceItems('   ')).toEqual(provinceItems())
  })

  it('keeps "Todas las provincias" on top while the user types, like the design', () => {
    expect(labels('Sant')).toEqual([
      'Todas las provincias',
      'Santiago',
      'Santiago Rodríguez',
      'Santo Domingo',
    ])
  })

  it('ignores case and accents', () => {
    expect(labels('SANCHEZ')).toEqual([
      'Todas las provincias',
      'María Trinidad Sánchez',
      'Sánchez Ramírez',
    ])
    expect(labels('rodriguez')).toContain('Santiago Rodríguez')
  })

  it('leaves only "Todas las provincias" when nothing matches', () => {
    expect(labels('zzz')).toEqual(['Todas las provincias'])
  })
})
