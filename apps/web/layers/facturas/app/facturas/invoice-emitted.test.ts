// The emitted invoice page as data (S5): what each block of the approved design shows for an invoice.
import { describe, expect, it } from 'vitest'
import { emittedInvoice } from './fixtures'
import {
  dateText,
  emittedLineRows,
  emittedSummary,
  factsOf,
  formErrorsFrom,
  typeLabel,
} from './invoice-emitted'

describe('dateText', () => {
  it('shows an ISO date as day/month/year, as the design does', () => {
    expect(dateText('2026-12-04')).toBe('04/12/2026')
  })
})

describe('typeLabel', () => {
  it('names the e-CF type above the e-NCF', () => {
    expect(typeLabel(31)).toBe('31 · Crédito fiscal')
    expect(typeLabel(32)).toBe('32 · Consumo')
  })
})

describe('factsOf ("Datos del comprobante")', () => {
  it('on a 31 on credit: buyer, document, payment due date and sequence expiry', () => {
    const invoice = emittedInvoice({
      paymentType: 2,
      paymentDueDate: '2027-01-03',
    })
    expect(factsOf(invoice, 'RNC 1-01-12345-6')).toEqual([
      { label: 'Fecha de emisión', value: '04/12/2026' },
      { label: 'Cliente', value: 'Ferretería El Progreso SRL' },
      { label: 'RNC o cédula', value: 'RNC 1-01-12345-6' },
      {
        label: 'Tipo de ingreso',
        value: '01 · Ingresos por operaciones (No financieros)',
      },
      { label: 'Tipo de pago', value: 'Crédito, hasta el 03/01/2027' },
      { label: 'Vence la secuencia', value: '31/12/2027' },
    ])
  })

  it('on a 32 with no buyer: "Consumidor final", no document and no sequence expiry (ADR 0055)', () => {
    const invoice = emittedInvoice({
      type: 32,
      encf: 'E320000000001',
      buyer: null,
      sequenceExpiresOn: null,
    })
    expect(factsOf(invoice, '')).toEqual([
      { label: 'Fecha de emisión', value: '04/12/2026' },
      { label: 'Cliente', value: 'Consumidor final' },
      { label: 'RNC o cédula', value: '—' },
      {
        label: 'Tipo de ingreso',
        value: '01 · Ingresos por operaciones (No financieros)',
      },
      { label: 'Tipo de pago', value: 'Contado' },
    ])
  })
})

describe('emittedLineRows', () => {
  it('shows each line as the API answered it: quantity, price, rate and amount', () => {
    expect(emittedLineRows(emittedInvoice())).toEqual([
      {
        key: '0',
        name: 'Soporte técnico por hora',
        quantity: '1.5',
        price: '4,000.00',
        rate: '18 %',
        amount: '6,000.00',
      },
    ])
  })
})

describe('emittedSummary', () => {
  it('uses the totals the API computed, with the same rows as the form', () => {
    expect(emittedSummary(emittedInvoice())).toEqual({
      rows: [
        { label: 'Gravado 18 %', value: '6,000.00' },
        { label: 'ITBIS 18 %', value: '1,080.00' },
      ],
      total: '7,080.00',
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
