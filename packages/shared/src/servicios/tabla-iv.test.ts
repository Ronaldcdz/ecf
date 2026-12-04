import { describe, expect, it } from 'vitest'
import {
  UNITS_OF_MEASURE,
  isUnitOfMeasureCode,
  unitOfMeasureOf,
} from './tabla-iv'

// Source of every expectation below: DGII "Formato e-CF v1.0", Tabla IV "Codificación unidad de medida"
// (docs/dgii/formato-e-cf-v1.0.pdf, printed pp. 85-87). Decision: ADR 0124 (the whole table).
describe('Tabla IV data', () => {
  it('has the 62 units of the table, with codes 1 to 62 in order and no gaps', () => {
    expect(UNITS_OF_MEASURE).toHaveLength(62)
    expect(UNITS_OF_MEASURE.map(({ code }) => code)).toEqual(
      Array.from({ length: 62 }, (_, index) => index + 1),
    )
  })

  it('has no repeated abbreviation or name', () => {
    const abbreviations = UNITS_OF_MEASURE.map(
      ({ abbreviation }) => abbreviation,
    )
    const names = UNITS_OF_MEASURE.map(({ name }) => name)
    expect(new Set(abbreviations).size).toBe(62)
    expect(new Set(names).size).toBe(62)
  })

  it.each([
    [1, 'BARR', 'Barril'],
    [12, 'DÍA', 'Día'],
    [19, 'HOR', 'Hora'],
    [22, 'kWh', 'Kilovatio Hora'],
    [29, 'MMBTU', 'Millones de Unidades Térmicas'],
    [43, 'UND', 'Unidad'],
    [52, 'GRT', 'Gross Register Tonnage (Toneladas de registro bruto)'],
    [62, 'OZT', 'Onzas Troy'],
  ])(
    'code %d is %s, "%s", as the table writes it',
    (code, abbreviation, name) => {
      expect(UNITS_OF_MEASURE[code - 1]).toEqual({ code, abbreviation, name })
    },
  )
})

describe('isUnitOfMeasureCode', () => {
  it.each([1, 19, 62])('accepts the table code %d', (code) => {
    expect(isUnitOfMeasureCode(code)).toBe(true)
  })

  it.each([0, 63, -1, 1.5])('rejects %s, which is not in the table', (code) => {
    expect(isUnitOfMeasureCode(code)).toBe(false)
  })
})

describe('unitOfMeasureOf', () => {
  it('finds a unit by its code, for the dropdown and the list', () => {
    expect(unitOfMeasureOf(19)).toEqual({
      code: 19,
      abbreviation: 'HOR',
      name: 'Hora',
    })
  })

  it('returns undefined for a code that is not in the table', () => {
    expect(unitOfMeasureOf(63)).toBeUndefined()
  })
})
