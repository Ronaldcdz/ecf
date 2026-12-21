import { describe, expect, it } from 'vitest'
import {
  MUNICIPALITIES,
  PROVINCES,
  isMunicipalityCode,
  isProvinceCode,
  municipalitiesOf,
  municipalityBelongsTo,
  municipalityNameOf,
  provinceNameOf,
} from './tabla-iii'

// Source of every expectation below: DGII "Formato e-CF v1.0", Tabla III
// (docs/dgii/formato-e-cf-v1.0.pdf, printed pp. 62-83). Decision: ADR 0114.
describe('Tabla III data', () => {
  it('has the 32 provinces of the table, including Distrito Nacional', () => {
    expect(PROVINCES).toHaveLength(32)
    expect(PROVINCES[0]).toEqual({ code: '010000', name: 'Distrito Nacional' })
  })

  it('has the 155 municipios of the table (no distritos municipales, ADR 0114)', () => {
    expect(MUNICIPALITIES).toHaveLength(155)
  })

  it('keeps province codes ending in 0000 and municipality codes ending in 00 but not 0000', () => {
    expect(PROVINCES.every(({ code }) => /^\d{2}0000$/.test(code))).toBe(true)
    expect(
      MUNICIPALITIES.every(
        ({ code }) => /^\d{4}00$/.test(code) && !code.endsWith('0000'),
      ),
    ).toBe(true)
  })

  it('has no repeated codes', () => {
    expect(new Set(PROVINCES.map((p) => p.code)).size).toBe(PROVINCES.length)
    expect(new Set(MUNICIPALITIES.map((m) => m.code)).size).toBe(
      MUNICIPALITIES.length,
    )
  })

  it('gives every municipality a province that exists (its first two digits)', () => {
    const provinceCodes = new Set(PROVINCES.map((p) => p.code))
    for (const { code } of MUNICIPALITIES) {
      expect(provinceCodes.has(`${code.slice(0, 2)}0000`)).toBe(true)
    }
  })

  it('gives every province at least one municipality', () => {
    for (const { code } of PROVINCES) {
      expect(municipalitiesOf(code).length).toBeGreaterThan(0)
    }
  })

  it('matches known rows of the table', () => {
    expect(PROVINCES).toContainEqual({ code: '320000', name: 'Santo Domingo' })
    expect(MUNICIPALITIES).toContainEqual({
      code: '010100',
      name: 'Santo Domingo de Guzmán',
    })
    expect(MUNICIPALITIES).toContainEqual({
      code: '320100',
      name: 'Santo Domingo Este',
    })
    expect(MUNICIPALITIES).toContainEqual({
      code: '320600',
      name: 'Los Alcarrizos',
    })
  })
})

describe('municipalitiesOf', () => {
  it('lists only the municipalities of that province', () => {
    const codes = municipalitiesOf('320000').map((m) => m.code)
    expect(codes).toEqual([
      '320100',
      '320200',
      '320300',
      '320400',
      '320500',
      '320600',
      '320700',
    ])
  })

  it('answers an empty list for a code that is not a province', () => {
    expect(municipalitiesOf('999900')).toEqual([])
    expect(municipalitiesOf('320100')).toEqual([])
    expect(municipalitiesOf('')).toEqual([])
  })
})

describe('isProvinceCode / isMunicipalityCode', () => {
  it('accepts codes of its own level', () => {
    expect(isProvinceCode('320000')).toBe(true)
    expect(isMunicipalityCode('320100')).toBe(true)
  })

  it('rejects the other level, distritos municipales and unknown codes', () => {
    expect(isProvinceCode('320100')).toBe(false)
    expect(isMunicipalityCode('320000')).toBe(false)
    expect(isMunicipalityCode('320101')).toBe(false) // distrito municipal, not stored (ADR 0114)
    expect(isProvinceCode('990000')).toBe(false)
    expect(isMunicipalityCode('990100')).toBe(false)
  })

  it('does not accept codes without their leading zeros', () => {
    expect(isProvinceCode('10000')).toBe(false)
    expect(isMunicipalityCode('10100')).toBe(false)
  })
})

describe('municipalityBelongsTo', () => {
  it('is true when the municipality is inside the province', () => {
    expect(municipalityBelongsTo('320000', '320100')).toBe(true)
    expect(municipalityBelongsTo('180000', '180600')).toBe(true) // Luperón, Puerto Plata
  })

  it('is false when the municipality is in another province', () => {
    expect(municipalityBelongsTo('180000', '320100')).toBe(false)
  })

  it('is false when either code does not exist', () => {
    expect(municipalityBelongsTo('320000', '329900')).toBe(false)
    expect(municipalityBelongsTo('990000', '990100')).toBe(false)
  })
})

describe('provinceNameOf and municipalityNameOf', () => {
  it('give the name of a province and of a municipality code (Tabla III)', () => {
    expect(provinceNameOf('010000')).toBe('Distrito Nacional')
    expect(provinceNameOf('320000')).toBe('Santo Domingo')
    expect(municipalityNameOf('010100')).toBe('Santo Domingo de Guzmán')
  })

  it('return undefined for a code that is not in the table, or from the other level', () => {
    expect(provinceNameOf('999999')).toBeUndefined()
    expect(provinceNameOf('010100')).toBeUndefined()
    expect(provinceNameOf('')).toBeUndefined()
    expect(municipalityNameOf('010000')).toBeUndefined()
    expect(municipalityNameOf('abc')).toBeUndefined()
  })
})
