import { describe, expect, it } from 'vitest'
import { z } from 'zod'
import { validationErrorsFrom } from '../errors'
import {
  clienteInputSchema,
  clienteSchema,
  clientesSchema,
  duplicateDocumentErrors,
  sortClientes,
} from './cliente'

// A valid client with only the three required fields (ADR 0100).
const minimal = {
  documentType: 'rnc',
  documentNumber: '101123456',
  businessName: 'Ferretería El Progreso SRL',
}

function errorsFor(input: unknown) {
  const result = clienteInputSchema.safeParse(input)
  if (result.success) return {}
  return validationErrorsFrom(result.error)
}

describe('clienteInputSchema: a valid client', () => {
  it('accepts a client with only the three required fields and saves the rest as null (ADR 0100, 0112)', () => {
    expect(clienteInputSchema.parse(minimal)).toEqual({
      ...minimal,
      email: null,
      address: null,
      province: null,
      municipality: null,
    })
  })

  it('accepts a client with every field filled in', () => {
    const full = {
      ...minimal,
      email: 'compras@progreso.ejemplo',
      address: 'Av. Constitución 45',
      province: '320000',
      municipality: '320100',
    }
    expect(clienteInputSchema.parse(full)).toEqual(full)
  })
})

describe('clienteInputSchema: document type', () => {
  it.each(['rnc', 'cedula'])('accepts "%s"', (documentType) => {
    const documentNumber = documentType === 'rnc' ? '101123456' : '00112345678'
    expect(() =>
      clienteInputSchema.parse({ ...minimal, documentType, documentNumber }),
    ).not.toThrow()
  })

  it.each([
    ['missing', undefined],
    ['empty', ''],
    ['another type (passport)', 'pasaporte'],
  ])('rejects a document type that is %s', (_label, documentType) => {
    expect(errorsFor({ ...minimal, documentType }).documentType).toEqual([
      'Elige el tipo de documento',
    ])
  })
})

// DGII field 38 <RNCComprador>: length "9 u 11", type NUM (docs/dgii/formato-e-cf-v1.0.pdf p. 13).
// Only length and digits are checked, no check digit (ADR 0093).
describe('clienteInputSchema: document number', () => {
  it('accepts an RNC of exactly 9 digits', () => {
    expect(errorsFor({ ...minimal, documentNumber: '131482017' })).toEqual({})
  })

  it('accepts a cédula of exactly 11 digits', () => {
    expect(
      errorsFor({
        ...minimal,
        documentType: 'cedula',
        documentNumber: '03104589216',
      }),
    ).toEqual({})
  })

  it.each([
    ['8 digits', '10112345'],
    ['10 digits', '1011234567'],
    ['11 digits (a cédula)', '00112345678'],
  ])('rejects an RNC with %s', (_label, documentNumber) => {
    expect(errorsFor({ ...minimal, documentNumber }).documentNumber).toEqual([
      'El RNC debe tener 9 dígitos',
    ])
  })

  it.each([
    ['10 digits', '0011234567'],
    ['12 digits', '001123456789'],
    ['9 digits (an RNC)', '101123456'],
  ])('rejects a cédula with %s', (_label, documentNumber) => {
    expect(
      errorsFor({ ...minimal, documentType: 'cedula', documentNumber })
        .documentNumber,
    ).toEqual(['La cédula debe tener 11 dígitos'])
  })

  it.each([
    [
      'dashes (the mask only shows them; the value is digits only, ADR 0094)',
      '1-01-12345-6',
    ],
    ['letters', '10112345A'],
    ['a space inside', '1011 23456'],
  ])('rejects a number with %s', (_label, documentNumber) => {
    expect(errorsFor({ ...minimal, documentNumber }).documentNumber).toEqual([
      'Escribe solo números',
    ])
  })

  it('removes spaces around the number before checking it', () => {
    const result = clienteInputSchema.parse({
      ...minimal,
      documentNumber: ' 101123456 ',
    })
    expect(result.documentNumber).toBe('101123456')
  })

  it('still checks the number when another field is missing, so every error shows at once', () => {
    expect(
      errorsFor({
        ...minimal,
        businessName: undefined,
        documentNumber: '1011',
      }),
    ).toEqual({
      businessName: ['Escribe la razón social'],
      documentNumber: ['El RNC debe tener 9 dígitos'],
    })
  })

  it.each([
    ['rnc', 'Escribe el RNC'],
    ['cedula', 'Escribe la cédula'],
  ])('asks for the number when it is empty (%s)', (documentType, message) => {
    expect(
      errorsFor({ ...minimal, documentType, documentNumber: '' })
        .documentNumber,
    ).toEqual([message])
  })
})

// DGII field 40 <RazonSocialComprador>: up to 150 characters (formato-e-cf-v1.0.pdf p. 14).
describe('clienteInputSchema: razón social', () => {
  it('removes spaces around it', () => {
    const result = clienteInputSchema.parse({
      ...minimal,
      businessName: '  Laura Méndez  ',
    })
    expect(result.businessName).toBe('Laura Méndez')
  })

  it.each([
    ['missing', undefined],
    ['empty', ''],
    ['only spaces', '   '],
  ])(
    'is required: rejects a razón social that is %s (ADR 0100)',
    (_label, businessName) => {
      expect(errorsFor({ ...minimal, businessName }).businessName).toEqual([
        'Escribe la razón social',
      ])
    },
  )

  it('accepts 150 characters and rejects 151', () => {
    expect(errorsFor({ ...minimal, businessName: 'a'.repeat(150) })).toEqual({})
    expect(
      errorsFor({ ...minimal, businessName: 'a'.repeat(151) }).businessName,
    ).toEqual(['La razón social no puede pasar de 150 caracteres'])
  })
})

// Optional fields: empty or only spaces is saved as null (ADR 0112).
describe('clienteInputSchema: empty optional fields become null', () => {
  it.each(['email', 'address', 'province', 'municipality'])(
    'saves an empty or blank %s as null',
    (field) => {
      expect(
        clienteInputSchema.parse({ ...minimal, [field]: '' })[field as 'email'],
      ).toBeNull()
      expect(
        clienteInputSchema.parse({ ...minimal, [field]: '   ' })[
          field as 'email'
        ],
      ).toBeNull()
      expect(
        clienteInputSchema.parse({ ...minimal, [field]: null })[
          field as 'email'
        ],
      ).toBeNull()
    },
  )
})

// DGII field 42 <CorreoComprador>: valid email, up to 80 characters (formato-e-cf-v1.0.pdf p. 14).
describe('clienteInputSchema: email', () => {
  it('removes spaces around it', () => {
    const result = clienteInputSchema.parse({
      ...minimal,
      email: ' info@cliente.ejemplo ',
    })
    expect(result.email).toBe('info@cliente.ejemplo')
  })

  it.each([
    ['no @', 'correo'],
    ['no domain', 'correo@'],
    ['a space inside', 'in fo@cliente.ejemplo'],
  ])('rejects an email with %s', (_label, email) => {
    expect(errorsFor({ ...minimal, email }).email).toEqual([
      'Escribe un correo válido',
    ])
  })

  it('accepts 80 characters and rejects 81', () => {
    const domain = '@cliente.ejemplo' // 16 characters
    expect(errorsFor({ ...minimal, email: 'a'.repeat(64) + domain })).toEqual(
      {},
    )
    expect(
      errorsFor({ ...minimal, email: 'a'.repeat(65) + domain }).email,
    ).toEqual(['El correo no puede pasar de 80 caracteres'])
  })
})

// DGII field 43 <DireccionComprador>: up to 100 characters (formato-e-cf-v1.0.pdf p. 14).
describe('clienteInputSchema: address', () => {
  it('accepts 100 characters and rejects 101', () => {
    expect(errorsFor({ ...minimal, address: 'a'.repeat(100) })).toEqual({})
    expect(errorsFor({ ...minimal, address: 'a'.repeat(101) }).address).toEqual(
      ['La dirección no puede pasar de 100 caracteres'],
    )
  })
})

// DGII fields 44 and 45: codes from Tabla III (formato-e-cf-v1.0.pdf p. 14). Only provincias and
// municipios are stored, not distritos municipales (ADR 0114). The form links the two dropdowns
// (S6); the schema keeps the same rule for any other caller, such as the API.
describe('clienteInputSchema: provincia and municipio codes', () => {
  it.each([
    ['5 digits', '21000'],
    ['7 digits', '2100000'],
    ['a name instead of a code', 'Santiago'],
    ['6 digits that are not in Tabla III', '999900'],
  ])('rejects codes with %s', (_label, code) => {
    const errors = errorsFor({ ...minimal, province: code, municipality: code })
    expect(errors.province).toEqual(['Elige una provincia válida'])
    expect(errors.municipality).toEqual(['Elige un municipio válido'])
  })

  it('rejects a municipio code used as provincia, and a provincia code used as municipio', () => {
    const errors = errorsFor({
      ...minimal,
      province: '320100',
      municipality: '320000',
    })
    expect(errors.province).toEqual(['Elige una provincia válida'])
    expect(errors.municipality).toEqual(['Elige un municipio válido'])
  })

  it('rejects a distrito municipal as municipio (ADR 0114)', () => {
    const errors = errorsFor({
      ...minimal,
      province: '320000',
      municipality: '320101',
    })
    expect(errors.municipality).toEqual(['Elige un municipio válido'])
  })

  it('accepts a municipio that belongs to the chosen provincia', () => {
    expect(
      errorsFor({ ...minimal, province: '320000', municipality: '320100' }),
    ).toEqual({})
  })

  it('accepts a provincia without a municipio', () => {
    expect(errorsFor({ ...minimal, province: '320000' })).toEqual({})
  })

  it('rejects a municipio from another provincia (review R3-municipality-province-link)', () => {
    const errors = errorsFor({
      ...minimal,
      province: '180000',
      municipality: '320100',
    })
    expect(errors.municipality).toEqual([
      'El municipio no pertenece a la provincia',
    ])
    expect(errors.province).toBeUndefined()
  })

  it('rejects a municipio without a provincia', () => {
    const errors = errorsFor({ ...minimal, municipality: '320100' })
    expect(errors.municipality).toEqual(['Elige primero la provincia'])
  })
})

describe('clienteSchema: a saved client', () => {
  const saved = {
    id: '3f2b8c1e-4d5a-4b6c-9d7e-8f9a0b1c2d3e',
    ...minimal,
    email: null,
    address: null,
    province: null,
    municipality: null,
  }

  it('accepts a saved client with a UUID and null optional fields (ADR 0111, 0112)', () => {
    expect(clienteSchema.parse(saved)).toEqual(saved)
  })

  // Review finding R3-saved-schema-type-length: the saved client follows the same
  // document rule as the form, so inconsistent data from the API is caught.
  it.each([
    ['an RNC with 11 digits', 'rnc', '00112345678'],
    ['a cédula with 9 digits', 'cedula', '101123456'],
  ])(
    'rejects a saved client with %s',
    (_label, documentType, documentNumber) => {
      expect(
        clienteSchema.safeParse({ ...saved, documentType, documentNumber })
          .success,
      ).toBe(false)
    },
  )

  it('rejects a saved client whose razón social is only spaces', () => {
    expect(
      clienteSchema.safeParse({ ...saved, businessName: '   ' }).success,
    ).toBe(false)
  })

  it('rejects a saved client whose id is not a UUID (ADR 0111)', () => {
    expect(clienteSchema.safeParse({ ...saved, id: '1' }).success).toBe(false)
  })

  it('rejects a saved client that is missing an optional key (it must be null, ADR 0112)', () => {
    const withoutEmail: Record<string, unknown> = { ...saved }
    delete withoutEmail.email
    expect(clienteSchema.safeParse(withoutEmail).success).toBe(false)
  })

  // Review finding R3-municipality-province-link: data from the API follows the same
  // location rule as the form.
  it('accepts a saved client whose municipio belongs to its provincia', () => {
    const located = { ...saved, province: '320000', municipality: '320100' }
    expect(clienteSchema.parse(located)).toEqual(located)
  })

  it.each([
    ['a municipio from another provincia', '180000', '320100'],
    ['a municipio without a provincia', null, '320100'],
    ['a distrito municipal as municipio', '320000', '320101'],
    ['a provincia that is not in Tabla III', '999900', null],
  ])('rejects a saved client with %s', (_label, province, municipality) => {
    expect(
      clienteSchema.safeParse({ ...saved, province, municipality }).success,
    ).toBe(false)
  })

  it('accepts the list of clients the API answers with', () => {
    expect(clientesSchema.parse([saved])).toEqual([saved])
  })
})

// A duplicate document is rejected with an error on the document field (ADR 0092);
// the text comes from the approved design (canvas board "editar con RNC duplicado").
describe('duplicateDocumentErrors', () => {
  it('names the RNC for an RNC', () => {
    expect(duplicateDocumentErrors('rnc')).toEqual({
      documentNumber: ['Ya existe un cliente con este RNC.'],
    })
  })

  it('names the cédula for a cédula', () => {
    expect(duplicateDocumentErrors('cedula')).toEqual({
      documentNumber: ['Ya existe un cliente con esta cédula.'],
    })
  })

  it('has the same { campo: [mensajes] } shape as the other validation errors', () => {
    const shape = z.record(z.string(), z.array(z.string()))
    expect(shape.safeParse(duplicateDocumentErrors('rnc')).success).toBe(true)
  })
})

// S14: rows sorted by razón social, A to Z. The server and the browser use this one function
// (ADR 0117), so the list stays in the same order after a create or an edit without a second call.
describe('sortClientes', () => {
  const base = {
    id: '3f2b8c1e-4d5a-4b6c-9d7e-8f9a0b1c2d3e',
    documentType: 'rnc' as const,
    documentNumber: '101123456',
    email: null,
    address: null,
    province: null,
    municipality: null,
  }
  const named = (businessName: string) => ({ ...base, businessName })

  it('puts the razón sociales in A to Z order', () => {
    const sorted = sortClientes([
      named('Zapatería'),
      named('Banco'),
      named('Café'),
    ])
    expect(sorted.map((c) => c.businessName)).toEqual([
      'Banco',
      'Café',
      'Zapatería',
    ])
  })

  it('sorts a letter with an accent next to its plain letter, and ignores case', () => {
    const sorted = sortClientes([
      named('Zeta'),
      named('ávila'),
      named('Alfa'),
      named('Beta'),
    ])
    expect(sorted.map((c) => c.businessName)).toEqual([
      'Alfa',
      'ávila',
      'Beta',
      'Zeta',
    ])
  })

  it('does not change the list it receives', () => {
    const original = [named('B'), named('A')]
    sortClientes(original)
    expect(original.map((c) => c.businessName)).toEqual(['B', 'A'])
  })

  it('answers an empty list for an empty list', () => {
    expect(sortClientes([])).toEqual([])
  })
})
