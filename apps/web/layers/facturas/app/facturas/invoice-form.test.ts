/**
 * The logic of the "Nueva factura" header as pure functions (S1, S4, S8; ADRs 0047–0054, 0141).
 */
import { describe, expect, it } from 'vitest'
import {
  clienteInitials,
  clienteSection,
  emptyInvoiceForm,
  incomeTypeItems,
  paymentMethodItems,
  paymentTypeOptions,
  typeItems,
  withType,
} from './invoice-form'

describe('emptyInvoiceForm', () => {
  it('starts as an e-CF 31 issued today, income type 01, paid in cash, with no client and no lines', () => {
    expect(emptyInvoiceForm('2026-12-04')).toEqual({
      type: 31,
      issueDate: '2026-12-04',
      incomeType: 1,
      clienteId: null,
      paymentType: 1,
      paymentMethod: null,
      paymentDueDate: null,
      lines: [],
    })
  })
})

describe('the lists of the form', () => {
  it('offers 31 and 32 with the labels of the design (ADR 0058)', () => {
    expect(typeItems()).toEqual([
      { label: '31 · Crédito fiscal', value: 31 },
      { label: '32 · Consumo', value: 32 },
    ])
  })

  it('offers the six income types, 01 first (ADR 0054)', () => {
    const items = incomeTypeItems()
    expect(items).toHaveLength(6)
    expect(items[0]).toEqual({
      label: '01 · Ingresos por operaciones (No financieros)',
      value: 1,
    })
  })
})

describe('paymentTypeOptions: Gratuito only on 32 (Formato field 9, p. 8)', () => {
  it('offers Contado and Crédito on 31', () => {
    expect(paymentTypeOptions(31).map((o) => o.label)).toEqual([
      'Contado',
      'Crédito',
    ])
  })

  it('offers Contado, Crédito and Gratuito on 32', () => {
    expect(paymentTypeOptions(32).map((o) => o.label)).toEqual([
      'Contado',
      'Crédito',
      'Gratuito',
    ])
  })
})

describe('paymentMethodItems: gift certificates only on 32 (Formato field 12, p. 8)', () => {
  it('leaves out "Bonos o certificados de regalo" on 31', () => {
    expect(paymentMethodItems(31).map((i) => i.value)).toEqual([
      1, 2, 3, 4, 6, 7, 8,
    ])
  })

  it('offers the eight methods on 32', () => {
    expect(paymentMethodItems(32).map((i) => i.value)).toEqual([
      1, 2, 3, 4, 5, 6, 7, 8,
    ])
  })
})

describe('withType: changing the type keeps the data (ADR 0052)', () => {
  it('keeps every field when the values are valid for the new type', () => {
    const form = {
      ...emptyInvoiceForm('2026-12-04'),
      clienteId: 'c1',
      paymentType: 2 as const,
      paymentDueDate: '2026-12-20',
    }
    expect(withType(form, 32)).toEqual({ ...form, type: 32 })
  })

  it('moves Gratuito back to Contado when the type becomes 31, because 31 cannot be free', () => {
    const form = {
      ...emptyInvoiceForm('2026-12-04'),
      type: 32 as const,
      paymentType: 3 as const,
    }
    expect(withType(form, 31).paymentType).toBe(1)
  })

  it('clears gift certificates when the type becomes 31', () => {
    const form = {
      ...emptyInvoiceForm('2026-12-04'),
      type: 32 as const,
      paymentMethod: 5 as const,
    }
    expect(withType(form, 31).paymentMethod).toBeNull()
  })

  it('does not change the form it receives', () => {
    const form = {
      ...emptyInvoiceForm('2026-12-04'),
      type: 32 as const,
      paymentType: 3 as const,
    }
    withType(form, 31)
    expect(form.paymentType).toBe(3)
  })
})

describe('clienteSection: the client is required on 31 and optional on 32 (ADR 0049)', () => {
  it('marks the client required on 31, with no help text', () => {
    expect(clienteSection(31)).toEqual({ required: true, help: null })
  })

  it('marks the client optional on 32 and explains when it becomes required', () => {
    expect(clienteSection(32)).toEqual({
      required: false,
      help: 'Obligatorio en facturas desde RD$250,000.00.',
    })
  })
})

describe('clienteInitials: the avatar of the chosen client', () => {
  it('takes the first letter of the first two words', () => {
    expect(clienteInitials('Distribuidora Ejemplo SRL')).toBe('DE')
  })

  it('takes one letter from a one-word name, in capitals', () => {
    expect(clienteInitials('ferretería')).toBe('F')
  })

  it('ignores extra spaces', () => {
    expect(clienteInitials('  Ana   Pérez ')).toBe('AP')
  })
})
