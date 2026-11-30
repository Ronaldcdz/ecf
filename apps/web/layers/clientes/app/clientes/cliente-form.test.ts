/**
 * The logic of the create/edit form (S5, S6, S11, ADR 0087, 0090, 0104): its initial values,
 * the linked provincia and municipio lists, what changing the document type does, and how the
 * messages of the server reach the fields. The texts come from the approved design (T2).
 */
import { describe, expect, it } from 'vitest'
import type { Cliente } from '@ecf/shared'
import {
  documentPlaceholder,
  emptyForm,
  formErrorsFrom,
  formFromCliente,
  modalTitle,
  municipalityItems,
  provinceFormItems,
  withDocumentType,
  withProvince,
} from './cliente-form'

const saved: Cliente = {
  id: '00000000-0000-4000-8000-000000000001',
  documentType: 'cedula',
  documentNumber: '00112345678',
  businessName: 'María Fernández Rosario',
  email: 'maria@correo.ejemplo',
  address: 'Calle 4 #12',
  province: '320000',
  municipality: '320100',
}

describe('emptyForm', () => {
  it('starts as an RNC with every field empty', () => {
    expect(emptyForm()).toEqual({
      documentType: 'rnc',
      documentNumber: '',
      businessName: '',
      email: '',
      address: '',
      province: undefined,
      municipality: undefined,
    })
  })

  it('gives a new object each time, so one form never changes another', () => {
    expect(emptyForm()).not.toBe(emptyForm())
  })
})

describe('formFromCliente', () => {
  it('copies the saved client, with the digits of the document', () => {
    expect(formFromCliente(saved)).toEqual({
      documentType: 'cedula',
      documentNumber: '00112345678',
      businessName: 'María Fernández Rosario',
      email: 'maria@correo.ejemplo',
      address: 'Calle 4 #12',
      province: '320000',
      municipality: '320100',
    })
  })

  it('turns the null of an empty optional field into an empty field (ADR 0112)', () => {
    const form = formFromCliente({
      ...saved,
      email: null,
      address: null,
      province: null,
      municipality: null,
    })
    expect(form).toMatchObject({
      email: '',
      address: '',
      province: undefined,
      municipality: undefined,
    })
  })
})

describe('withProvince: the municipio list follows the provincia (S6, ADR 0087)', () => {
  const form = formFromCliente(saved)

  it('empties the municipio when the provincia changes', () => {
    expect(withProvince(form, '250000').municipality).toBeUndefined()
    expect(withProvince(form, '250000').province).toBe('250000')
  })

  it('keeps the municipio when the same provincia is chosen again', () => {
    expect(withProvince(form, '320000').municipality).toBe('320100')
  })

  it('empties the municipio when the provincia is cleared', () => {
    expect(withProvince(form, undefined)).toMatchObject({
      province: undefined,
      municipality: undefined,
    })
    expect(withProvince(form, null).province).toBeUndefined()
  })

  it('does not change the form it receives', () => {
    withProvince(form, '250000')
    expect(form.province).toBe('320000')
    expect(form.municipality).toBe('320100')
  })
})

describe('withDocumentType: changing the type empties the number (ADR 0104)', () => {
  const form = formFromCliente(saved)

  it('empties the number when the type changes', () => {
    expect(withDocumentType(form, 'rnc')).toMatchObject({
      documentType: 'rnc',
      documentNumber: '',
    })
  })

  it('keeps the number when the same type is chosen again', () => {
    expect(withDocumentType(form, 'cedula').documentNumber).toBe('00112345678')
  })

  it('keeps every other field', () => {
    expect(withDocumentType(form, 'rnc')).toMatchObject({
      businessName: 'María Fernández Rosario',
      province: '320000',
      municipality: '320100',
    })
  })

  it('does not change the form it receives', () => {
    withDocumentType(form, 'rnc')
    expect(form.documentNumber).toBe('00112345678')
  })
})

describe('the lists of the form', () => {
  it('lists the 32 provincias of Tabla III, without "Todas las provincias"', () => {
    const items = provinceFormItems()
    expect(items).toHaveLength(32)
    expect(items[0]).toEqual({ label: 'Distrito Nacional', value: '010000' })
  })

  it('lists only the municipios of the chosen provincia', () => {
    expect(municipalityItems('320000').map((item) => item.label)).toEqual([
      'Santo Domingo Este',
      'Santo Domingo Oeste',
      'Santo Domingo Norte',
      'Boca Chica',
      'San Antonio de Guerra',
      'Los Alcarrizos',
      'Pedro Brand',
    ])
  })

  it('lists no municipio when there is no provincia', () => {
    expect(municipalityItems(undefined)).toEqual([])
  })
})

describe('texts of the design', () => {
  it('shows an example of the document that matches the type (S11)', () => {
    expect(documentPlaceholder('rnc')).toBe('1-01-12345-6')
    expect(documentPlaceholder('cedula')).toBe('001-1234567-8')
  })

  it('titles the modal "Nuevo cliente" or "Editar cliente"', () => {
    expect(modalTitle(undefined)).toBe('Nuevo cliente')
    expect(modalTitle(saved)).toBe('Editar cliente')
  })
})

describe('formErrorsFrom: the messages of the server, for the fields of the form (S10)', () => {
  it('gives one error per message, named after its field', () => {
    expect(
      formErrorsFrom({
        documentNumber: ['Ya existe un cliente con este RNC.'],
        email: ['Escribe un correo válido', 'Otro mensaje'],
      }),
    ).toEqual([
      { name: 'documentNumber', message: 'Ya existe un cliente con este RNC.' },
      { name: 'email', message: 'Escribe un correo válido' },
      { name: 'email', message: 'Otro mensaje' },
    ])
  })

  it('gives no errors for no messages', () => {
    expect(formErrorsFrom({})).toEqual([])
  })
})
