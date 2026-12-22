// The emitted invoice page as data: what it shows around the sheet, and the errors of the form that emits it.
import { describe, expect, it } from 'vitest'
import { emittedInvoice } from './fixtures'
import { dateText, formErrorsFrom, termsOf } from './invoice-emitted'

describe('dateText', () => {
  it('shows an ISO date as day/month/year, as the design does', () => {
    expect(dateText('2026-12-04')).toBe('04/12/2026')
  })
})

describe('termsOf (the line above the sheet, ADR 0214)', () => {
  it('on credit: the payment type with its due date, and the income type', () => {
    const invoice = emittedInvoice({
      paymentType: 2,
      paymentDueDate: '2027-01-03',
    })
    expect(termsOf(invoice)).toEqual([
      { label: 'Tipo de pago', value: 'Crédito, hasta el 03/01/2027' },
      {
        label: 'Tipo de ingreso',
        value: '01 · Ingresos por operaciones (No financieros)',
      },
    ])
  })

  it('in cash: the payment type has no due date', () => {
    expect(termsOf(emittedInvoice())[0]).toEqual({
      label: 'Tipo de pago',
      value: 'Contado',
    })
  })
})

describe('formErrorsFrom', () => {
  it('turns a 400 answer into one form error per message, keeping the path of each field', () => {
    expect(
      formErrorsFrom({
        clienteId: ['Ese cliente ya no existe.'],
        'lines.0.quantity': ['Uno', 'Dos'],
      }),
    ).toEqual([
      { name: 'clienteId', message: 'Ese cliente ya no existe.' },
      { name: 'lines.0.quantity', message: 'Uno' },
      { name: 'lines.0.quantity', message: 'Dos' },
    ])
  })
})
