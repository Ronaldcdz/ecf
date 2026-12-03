import { describe, expect, it } from 'vitest'
import { validationErrorsFrom } from '../errors'
import {
  DGII_ITEM_TYPE_CODE,
  ITBIS_RATES,
  itbisRateOf,
  servicioInputSchema,
  servicioSchema,
  serviciosSchema,
  sortServicios,
} from './servicio'
import type { Servicio } from './servicio'

// A valid service with only the four required fields (ADR 0121).
const minimal = {
  name: 'Consultoría por hora',
  itemType: 'servicio',
  unitPrice: 2500,
  itbisRate: 1,
}

function errorsFor(input: unknown) {
  const result = servicioInputSchema.safeParse(input)
  if (result.success) return {}
  return validationErrorsFrom(result.error)
}

describe('servicioInputSchema: a valid service', () => {
  it('accepts a service with only the four required fields and saves the rest as null (ADR 0121)', () => {
    expect(servicioInputSchema.parse(minimal)).toEqual({
      ...minimal,
      description: null,
      unitOfMeasure: null,
    })
  })

  it('accepts a service with every field filled in', () => {
    const full = {
      ...minimal,
      description: 'Asesoría por hora, presencial o remota',
      unitOfMeasure: 19,
    }
    expect(servicioInputSchema.parse(full)).toEqual(full)
  })

  it('removes the spaces around the name and the description', () => {
    expect(
      servicioInputSchema.parse({
        ...minimal,
        name: '  Diseño de logo  ',
        description: '  Tres propuestas  ',
      }),
    ).toMatchObject({ name: 'Diseño de logo', description: 'Tres propuestas' })
  })

  it('saves an empty or blank description as null', () => {
    expect(
      servicioInputSchema.parse({ ...minimal, description: '   ' }),
    ).toMatchObject({ description: null })
  })
})

describe('servicioInputSchema: name (DGII field 8, max 80)', () => {
  it.each([
    ['missing', undefined],
    ['empty', ''],
    ['only spaces', '   '],
  ])('rejects a name that is %s', (_label, name) => {
    expect(errorsFor({ ...minimal, name })).toEqual({
      name: ['Escribe el nombre del servicio.'],
    })
  })

  it('accepts a name of exactly 80 characters', () => {
    expect(errorsFor({ ...minimal, name: 'a'.repeat(80) })).toEqual({})
  })

  it('rejects a name of 81 characters', () => {
    expect(errorsFor({ ...minimal, name: 'a'.repeat(81) })).toEqual({
      name: ['El nombre no puede pasar de 80 caracteres.'],
    })
  })
})

describe('servicioInputSchema: bien o servicio (DGII field 9, required)', () => {
  it.each(['bien', 'servicio'])('accepts "%s"', (itemType) => {
    expect(errorsFor({ ...minimal, itemType })).toEqual({})
  })

  it.each([
    ['missing', undefined],
    ['empty', ''],
    ['another value', 'producto'],
  ])('rejects a value that is %s', (_label, itemType) => {
    expect(errorsFor({ ...minimal, itemType })).toEqual({
      itemType: ['Elige si es un bien o un servicio.'],
    })
  })

  it('maps each value to its DGII code: 1 = bien, 2 = servicio', () => {
    expect(DGII_ITEM_TYPE_CODE).toEqual({ bien: 1, servicio: 2 })
  })
})

describe('servicioInputSchema: unit price (DGII field 25, ADRs 0122 and 0129)', () => {
  it.each([
    ['zero', 0],
    ['one cent', 0.01],
    ['a whole price', 2500],
    ['one decimal', 2500.5],
    ['two decimals', 1500.25],
    ['a price whose cents are not exact in binary', 0.29],
  ])('accepts %s (%d)', (_label, unitPrice) => {
    expect(errorsFor({ ...minimal, unitPrice })).toEqual({})
  })

  it.each([
    ['missing', undefined],
    ['text', '2500'],
    ['not a number', Number.NaN],
  ])('rejects a price that is %s', (_label, unitPrice) => {
    expect(errorsFor({ ...minimal, unitPrice })).toEqual({
      unitPrice: ['Escribe el precio.'],
    })
  })

  it('rejects a negative price', () => {
    expect(errorsFor({ ...minimal, unitPrice: -1 })).toEqual({
      unitPrice: ['El precio no puede ser negativo.'],
    })
  })

  // Review R3-001, ADR 0136: the cap keeps prices far below the size where binary floats lose cents.
  it('accepts the highest price, RD$999,999,999.99', () => {
    expect(errorsFor({ ...minimal, unitPrice: 999_999_999.99 })).toEqual({})
  })

  it('rejects a price above RD$999,999,999.99', () => {
    expect(errorsFor({ ...minimal, unitPrice: 1_000_000_000 })).toEqual({
      unitPrice: ['El precio no puede pasar de RD$999,999,999.99.'],
    })
  })

  // Over the cap with 3 decimals shows only the cap message, the bigger problem.
  it('shows only the cap message for a price over the cap with 3 decimals', () => {
    expect(errorsFor({ ...minimal, unitPrice: 1_000_000_000.555 })).toEqual({
      unitPrice: ['El precio no puede pasar de RD$999,999,999.99.'],
    })
  })

  it.each([1500.255, 0.001, 999_999_998.999])(
    'rejects more than 2 decimals (%d)',
    (unitPrice) => {
      expect(errorsFor({ ...minimal, unitPrice })).toEqual({
        unitPrice: ['Usa como máximo 2 decimales.'],
      })
    },
  )
})

describe('servicioInputSchema: ITBIS rate (DGII field 4, ADR 0123)', () => {
  it.each([1, 2, 3, 4])('accepts the DGII code %d', (itbisRate) => {
    expect(errorsFor({ ...minimal, itbisRate })).toEqual({})
  })

  it.each([
    ['missing', undefined],
    ['0, "no facturable", which is not offered', 0],
    ['5, which does not exist', 5],
    ['the percentage instead of the code', 18],
    ['text', '1'],
  ])('rejects a rate that is %s', (_label, itbisRate) => {
    expect(errorsFor({ ...minimal, itbisRate })).toEqual({
      itbisRate: ['Elige la tasa de ITBIS.'],
    })
  })
})

describe('ITBIS_RATES: the four rates offered (formato-e-cf-v1.0.pdf p. 35)', () => {
  it('lists code, percentage and label in the order the form shows them', () => {
    expect(ITBIS_RATES).toEqual([
      { code: 1, percent: 18, label: '18 %' },
      { code: 2, percent: 16, label: '16 %' },
      { code: 3, percent: 0, label: '0 %' },
      { code: 4, percent: 0, label: 'Exento' },
    ])
  })

  it('finds a rate by its code, so exento and 0 % stay different', () => {
    expect(itbisRateOf(3).label).toBe('0 %')
    expect(itbisRateOf(4).label).toBe('Exento')
  })
})

describe('servicioInputSchema: description (DGII field 10, max 1000)', () => {
  it('accepts a description of exactly 1000 characters', () => {
    expect(errorsFor({ ...minimal, description: 'a'.repeat(1000) })).toEqual({})
  })

  it('rejects a description of 1001 characters', () => {
    expect(errorsFor({ ...minimal, description: 'a'.repeat(1001) })).toEqual({
      description: ['La descripción no puede pasar de 1000 caracteres.'],
    })
  })

  // A wrong type also gets a Spanish text, like every other field.
  it('rejects a description that is not text', () => {
    expect(errorsFor({ ...minimal, description: 42 })).toEqual({
      description: ['La descripción debe ser texto.'],
    })
  })
})

describe('servicioInputSchema: unit of measure (optional, a Tabla IV code, ADR 0124)', () => {
  it.each([1, 19, 62])('accepts the Tabla IV code %d', (unitOfMeasure) => {
    expect(errorsFor({ ...minimal, unitOfMeasure })).toEqual({})
  })

  it.each([null, undefined])('saves %s as null', (unitOfMeasure) => {
    expect(
      servicioInputSchema.parse({ ...minimal, unitOfMeasure }),
    ).toMatchObject({ unitOfMeasure: null })
  })

  it.each([0, -1, 1.5, '19', 63])('rejects %s', (unitOfMeasure) => {
    expect(errorsFor({ ...minimal, unitOfMeasure })).toEqual({
      unitOfMeasure: ['Elige una unidad de medida válida.'],
    })
  })
})

describe('servicioInputSchema: several errors at once', () => {
  it('reports every required field when the form is sent empty', () => {
    expect(errorsFor({})).toEqual({
      name: ['Escribe el nombre del servicio.'],
      itemType: ['Elige si es un bien o un servicio.'],
      unitPrice: ['Escribe el precio.'],
      itbisRate: ['Elige la tasa de ITBIS.'],
    })
  })
})

const saved = {
  id: '0f8fad5b-d9cb-469f-a165-70867728950e',
  name: 'Diseño de logo',
  itemType: 'servicio',
  unitPrice: 12000,
  itbisRate: 1,
  description: null,
  unitOfMeasure: null,
} satisfies Servicio

describe('servicioSchema: a saved service, as the API answers it', () => {
  it('accepts a saved service with a UUID id', () => {
    expect(servicioSchema.parse(saved)).toEqual(saved)
  })

  it('rejects a saved service without a valid id', () => {
    expect(servicioSchema.safeParse({ ...saved, id: '1' }).success).toBe(false)
  })

  it('rejects a saved service that breaks a field rule, such as 3 decimals', () => {
    expect(
      servicioSchema.safeParse({ ...saved, unitPrice: 1.005 }).success,
    ).toBe(false)
  })

  it('reads a list of saved services', () => {
    expect(serviciosSchema.parse([saved])).toEqual([saved])
  })
})

describe('repeated names are allowed (ADR 0128)', () => {
  it('accepts two saved services with the same name', () => {
    const twin = {
      ...saved,
      id: '7c9e6679-7425-40de-944b-e07fc1f90ae7',
      unitPrice: 9000,
    }
    expect(serviciosSchema.parse([saved, twin])).toHaveLength(2)
  })
})

describe('sortServicios: name, A to Z (S12)', () => {
  it('puts lowercase and accented names in alphabetical order, and returns a copy', () => {
    const list = [
      {
        ...saved,
        id: '1b4e28ba-2fa1-4d3b-a3f5-ef19b5a7633b',
        name: 'soporte técnico',
      },
      {
        ...saved,
        id: '6fa459ea-ee8a-4ca4-894e-db77e160355e',
        name: 'Álbum de fotos',
      },
      {
        ...saved,
        id: '16fd2706-8baf-433b-82eb-8c7fada847da',
        name: 'Asesoría contable',
      },
    ]
    const sorted = sortServicios(list)
    expect(sorted.map((s) => s.name)).toEqual([
      'Álbum de fotos',
      'Asesoría contable',
      'soporte técnico',
    ])
    expect(list[0]?.name).toBe('soporte técnico')
  })

  // Review R3-003, ADR 0128: repeated names are allowed; services with the very same name keep their order.
  it('keeps the original order of services with the same name', () => {
    const first = {
      ...saved,
      id: '1b4e28ba-2fa1-4d3b-a3f5-ef19b5a7633b',
      unitPrice: 9000,
    }
    const second = {
      ...saved,
      id: '6fa459ea-ee8a-4ca4-894e-db77e160355e',
      unitPrice: 12000,
    }
    expect(sortServicios([first, second]).map((s) => s.unitPrice)).toEqual([
      9000, 12000,
    ])
    expect(sortServicios([second, first]).map((s) => s.unitPrice)).toEqual([
      12000, 9000,
    ])
  })
})
