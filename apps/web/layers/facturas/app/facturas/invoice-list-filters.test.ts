/**
 * The texts of the filter bar (odd/tasks/listado-de-facturas.md S1, S7–S9; ADRs 0174, 0175, 0178).
 * Plain functions, so they run without Nuxt. The texts come from the approved design (T2, canvas v122).
 */
import { describe, expect, it } from 'vitest'
import type { Cliente, InvoiceListQuery } from '@ecf/shared'
import { NO_FILTERS } from './invoice-list-query'
import {
  activeFilterCount,
  clienteFilterText,
  DATE_OPTIONS,
  dateFilterChange,
  dateFilterText,
  dateOptionOf,
  seeResultsText,
  statusFilterText,
  typeFilterText,
} from './invoice-list-filters'

// A Friday, so "Esta semana" is Monday 07 to Sunday 13.
const TODAY = '2026-12-11'
const CLIENTE_ID = '00000000-0000-4000-8000-000000000001'

function query(overrides: Partial<InvoiceListQuery> = {}): InvoiceListQuery {
  return { ...NO_FILTERS, ...overrides }
}

const cliente = {
  id: CLIENTE_ID,
  businessName: 'Comercial Ejemplo SRL',
} as Cliente

describe('the date options (S7; ADRs 0162, 0175)', () => {
  it('offers Todas, the four shortcuts and Personalizado, in the order of the design', () => {
    expect(DATE_OPTIONS.map((option) => option.label)).toEqual([
      'Todas',
      'Hoy',
      'Esta semana',
      'Este mes',
      'Mes pasado',
      'Personalizado',
    ])
  })

  it('no dates is "Todas"', () => {
    expect(dateOptionOf(null, null, TODAY)).toBe('todas')
  })

  it('the range of a shortcut is that shortcut', () => {
    expect(dateOptionOf('2026-12-07', '2026-12-13', TODAY)).toBe('esta-semana')
  })

  it('any other range is "Personalizado", also with only one end', () => {
    expect(dateOptionOf('2026-11-01', '2026-11-15', TODAY)).toBe(
      'personalizado',
    )
    expect(dateOptionOf('2026-11-01', null, TODAY)).toBe('personalizado')
  })
})

describe('choosing a date option (S7, S10; ADRs 0162, 0175)', () => {
  it('"Todas" removes both dates', () => {
    expect(dateFilterChange('todas', TODAY)).toEqual({ from: null, to: null })
  })

  it('a shortcut sets its range', () => {
    expect(dateFilterChange('mes-pasado', TODAY)).toEqual({
      from: '2026-11-01',
      to: '2026-11-30',
    })
  })

  it('"Personalizado" changes no filter: it only shows the calendar', () => {
    expect(dateFilterChange('personalizado', TODAY)).toBeNull()
  })
})

describe('the text of the date button (ADRs 0174, 0175)', () => {
  it('says "Todas" with no dates', () => {
    expect(dateFilterText(null, null, TODAY)).toBe('Todas')
  })

  it('says the name of the shortcut', () => {
    expect(dateFilterText('2026-12-01', '2026-12-31', TODAY)).toBe('Este mes')
    expect(dateFilterText('2026-12-11', '2026-12-11', TODAY)).toBe('Hoy')
  })

  it('says the range of a custom period, as under the calendar', () => {
    expect(dateFilterText('2026-11-01', '2026-11-15', TODAY)).toBe(
      'Del 01/11/2026 al 15/11/2026',
    )
  })

  it('a URL with only one end says which one', () => {
    expect(dateFilterText('2026-11-01', null, TODAY)).toBe('Desde 01/11/2026')
    expect(dateFilterText(null, '2026-11-15', TODAY)).toBe('Hasta 15/11/2026')
  })
})

describe('the text of the cliente button (S8; ADR 0174)', () => {
  it('says "Todos" with no client', () => {
    expect(clienteFilterText(null, [cliente])).toBe('Todos')
  })

  it('says the name of the chosen client', () => {
    expect(clienteFilterText(CLIENTE_ID, [cliente])).toBe(
      'Comercial Ejemplo SRL',
    )
  })

  it('says "Un cliente" while the clients load, or for an id no client has', () => {
    expect(clienteFilterText(CLIENTE_ID, [])).toBe('Un cliente')
  })
})

describe('the text of the tipo and estado buttons (S9; ADR 0174)', () => {
  it('empty means all: "Todos"', () => {
    expect(typeFilterText([])).toBe('Todos')
    expect(statusFilterText([])).toBe('Todos')
  })

  it('several values are their names separated by comma, in the order of the options', () => {
    expect(statusFilterText(['en-proceso', 'rechazado'])).toBe(
      'Rechazado, En proceso',
    )
    expect(typeFilterText([32, 31])).toBe('31 · Crédito fiscal, 32 · Consumo')
  })
})

describe('the mobile "Filtros" button and panel (ADR 0178)', () => {
  it('counts each active filter once; the two dates are one filter', () => {
    expect(activeFilterCount(query())).toBe(0)
    expect(
      activeFilterCount(
        query({
          from: '2026-12-01',
          to: '2026-12-31',
          clienteId: CLIENTE_ID,
          type: [31, 32],
          status: ['rechazado'],
        }),
      ),
    ).toBe(4)
  })

  it('"Ver N facturas" uses the filtered total, in singular for one', () => {
    expect(seeResultsText(2)).toBe('Ver 2 facturas')
    expect(seeResultsText(1)).toBe('Ver 1 factura')
    expect(seeResultsText(0)).toBe('Ver 0 facturas')
  })
})
