// The pure logic of the create/edit modal (T8 of `odd/tasks/gestion-de-servicios.md`: S2, S4-S9).
// Each describe names the spec or ADR it proves; the texts come from the approved design (T2).
import { servicioInputSchema } from '@ecf/shared'
import type { Servicio } from '@ecf/shared'
import { describe, expect, it } from 'vitest'
import {
  emptyForm,
  formErrorsFrom,
  formFromServicio,
  itemTypeItems,
  modalTitle,
  priceFromText,
  priceInputText,
  rateItems,
  unitItems,
} from './servicio-form'

const consultoria: Servicio = {
  id: '6f1c2b8e-3d4a-4b5c-9e7f-1a2b3c4d5e6f',
  name: 'Consultoría por hora',
  itemType: 'servicio',
  unitPrice: 2500,
  itbisRate: 1,
  description: 'Asesoría contable',
  unitOfMeasure: 19,
}

describe('emptyForm', () => {
  it('starts with every field empty: bien o servicio and tasa have no initial value (ADR 0132)', () => {
    expect(emptyForm()).toEqual({
      name: '',
      itemType: undefined,
      itbisRate: undefined,
      unitPrice: undefined,
      unitOfMeasure: undefined,
      description: '',
    })
  })

  it('gives a new object each time, so one form never changes another', () => {
    expect(emptyForm()).not.toBe(emptyForm())
  })
})

describe('formFromServicio', () => {
  it('copies the saved service', () => {
    expect(formFromServicio(consultoria)).toEqual({
      name: 'Consultoría por hora',
      itemType: 'servicio',
      itbisRate: 1,
      unitPrice: 2500,
      unitOfMeasure: 19,
      description: 'Asesoría contable',
    })
  })

  it('turns the null of an empty optional field into an empty field (ADR 0112)', () => {
    const form = formFromServicio({
      ...consultoria,
      description: null,
      unitOfMeasure: null,
    })
    expect(form.description).toBe('')
    expect(form.unitOfMeasure).toBeUndefined()
  })
})

describe('priceInputText: the price in the field, as the design writes it (ADR 0133)', () => {
  it('uses a comma for thousands and always two decimals', () => {
    expect(priceInputText(2500)).toBe('2,500.00')
    expect(priceInputText(1234567.5)).toBe('1,234,567.50')
  })

  it('writes zero as 0.00', () => {
    expect(priceInputText(0)).toBe('0.00')
  })
})

describe('priceFromText: what the user typed in the price field, as a number', () => {
  it('reads a plain number', () => {
    expect(priceFromText('2500')).toBe(2500)
    expect(priceFromText('2500.5')).toBe(2500.5)
  })

  it('accepts commas for thousands, as the field shows them', () => {
    expect(priceFromText('2,500.00')).toBe(2500)
  })

  it('ignores spaces around the number', () => {
    expect(priceFromText('  150 ')).toBe(150)
  })

  it('gives no number for an empty field', () => {
    expect(priceFromText('')).toBeUndefined()
    expect(priceFromText('   ')).toBeUndefined()
  })

  it('keeps a negative sign, so the schema can say the price cannot be negative', () => {
    expect(priceFromText('-5')).toBe(-5)
  })

  it('gives NaN for text that is not a number, so the schema rejects it', () => {
    expect(priceFromText('abc')).toBeNaN()
    expect(priceFromText('1.2.3')).toBeNaN()
    expect(priceFromText('.')).toBeNaN()
  })
})

describe('the price text through the shared schema: the form state the modal validates (S5, S6)', () => {
  // The modal validates its state with `servicioInputSchema`; the price in that state is
  // `priceFromText` of the field. These tests prove the messages of packages/shared reach the field.
  function messagesFor(priceText: string, form = emptyForm()) {
    const result = servicioInputSchema.safeParse({
      ...form,
      unitPrice: priceFromText(priceText),
    })
    if (result.success) return []
    return result.error.issues
      .filter((issue) => issue.path[0] === 'unitPrice')
      .map((issue) => issue.message)
  }

  it('asks for every required field of an empty form, and only those (S5)', () => {
    const result = servicioInputSchema.safeParse(emptyForm())
    expect(result.success).toBe(false)
    expect(
      result.error?.issues.map((issue) => [issue.path[0], issue.message]),
    ).toEqual([
      ['name', 'Escribe el nombre del servicio.'],
      ['itemType', 'Elige si es un bien o un servicio.'],
      ['unitPrice', 'Escribe el precio.'],
      ['itbisRate', 'Elige la tasa de ITBIS.'],
    ])
  })

  it('gives the data the API takes from a filled form: empty optional fields as null', () => {
    const form = {
      ...emptyForm(),
      name: 'Diseño de logo',
      itemType: 'servicio' as const,
      itbisRate: 1 as const,
      unitPrice: priceFromText('4,000.00'),
    }
    expect(servicioInputSchema.parse(form)).toEqual({
      name: 'Diseño de logo',
      itemType: 'servicio',
      itbisRate: 1,
      unitPrice: 4000,
      unitOfMeasure: null,
      description: null,
    })
  })

  it('rejects a third decimal, as in the design: "1,500.255" (S6, ADR 0129)', () => {
    expect(messagesFor('1,500.255')).toEqual(['Usa como máximo 2 decimales.'])
  })

  it('rejects a negative price and a price over the cap (S6, ADR 0136)', () => {
    expect(messagesFor('-1')).toEqual(['El precio no puede ser negativo.'])
    expect(messagesFor('1,000,000,000')).toEqual([
      'El precio no puede pasar de RD$999,999,999.99.',
    ])
  })

  it('asks for the price again when the text is not a number', () => {
    expect(messagesFor('abc')).toEqual(['Escribe el precio.'])
  })

  it('accepts a price of zero (S6, ADR 0129)', () => {
    expect(messagesFor('0')).toEqual([])
  })
})

describe('the lists of the form', () => {
  it('offers "Servicio" first and then "Bien", as in the design (ADR 0132)', () => {
    expect(itemTypeItems()).toEqual([
      { label: 'Servicio', value: 'servicio' },
      { label: 'Bien', value: 'bien' },
    ])
  })

  it('offers the four DGII rates by their code, without code 0 "No facturable" (S7, ADR 0123)', () => {
    expect(rateItems()).toEqual([
      { label: '18 %', value: 1 },
      { label: '16 %', value: 2 },
      { label: '0 %', value: 3 },
      { label: 'Exento', value: 4 },
    ])
  })

  it('offers the whole Tabla IV, each unit with its name, code and abbreviation (S8, ADR 0124)', () => {
    const units = unitItems()
    expect(units).toHaveLength(62)
    expect(units[0]).toEqual({
      label: 'Barril',
      value: 1,
      abbreviation: 'BARR',
    })
    expect(units.find((unit) => unit.abbreviation === 'HOR')).toEqual({
      label: 'Hora',
      value: 19,
      abbreviation: 'HOR',
    })
  })
})

describe('texts of the design', () => {
  it('titles the modal "Nuevo servicio" or "Editar servicio"', () => {
    expect(modalTitle(undefined)).toBe('Nuevo servicio')
    expect(modalTitle(consultoria)).toBe('Editar servicio')
  })
})

describe('formErrorsFrom: the messages of the server, for the fields of the form', () => {
  it('gives one error per message, named after its field', () => {
    expect(
      formErrorsFrom({
        name: ['Escribe el nombre del servicio.'],
        unitPrice: ['Escribe el precio.', 'Otro mensaje.'],
      }),
    ).toEqual([
      { name: 'name', message: 'Escribe el nombre del servicio.' },
      { name: 'unitPrice', message: 'Escribe el precio.' },
      { name: 'unitPrice', message: 'Otro mensaje.' },
    ])
  })

  it('gives no errors for no messages', () => {
    expect(formErrorsFrom({})).toEqual([])
  })

  it('leaves out the messages of keys that are not fields of the form, which no field could show (review R3-002)', () => {
    expect(
      formErrorsFrom({
        codigo: ['Campo desconocido.'],
        unitPrice: ['Escribe el precio.'],
      }),
    ).toEqual([{ name: 'unitPrice', message: 'Escribe el precio.' }])
    expect(formErrorsFrom({ codigo: ['Campo desconocido.'] })).toEqual([])
  })
})
