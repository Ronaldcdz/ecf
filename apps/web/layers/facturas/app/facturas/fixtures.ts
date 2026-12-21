// Sample data shared by the facturas tests: a valid form input and the invoice the API answers for it.
import type { Invoice, InvoiceInput } from '@ecf/shared'

export const INPUT: InvoiceInput = {
  type: 31,
  issueDate: '2026-12-04',
  incomeType: 1,
  clienteId: '00000000-0000-4000-9000-000000000001',
  paymentType: 1,
  paymentMethod: null,
  paymentDueDate: null,
  lines: [
    {
      serviceId: null,
      name: 'Soporte técnico por hora',
      itemType: 'servicio',
      unitPrice: 4000,
      quantity: 1.5,
      itbisRate: 1,
      discount: null,
      saveToCatalog: false,
    },
  ],
}

export function emittedInvoice(overrides: Partial<Invoice> = {}): Invoice {
  return {
    id: '5b7e9c1d-2a3f-4e6b-8c0d-9e1f2a3b4c5d',
    encf: 'E310000000001',
    type: 31,
    issueDate: '2026-12-04',
    incomeType: 1,
    buyer: {
      id: '00000000-0000-4000-9000-000000000001',
      documentType: 'rnc',
      documentNumber: '101123456',
      businessName: 'Ferretería El Progreso SRL',
    },
    paymentType: 1,
    paymentMethod: null,
    paymentDueDate: null,
    sequenceExpiresOn: '2027-12-31',
    status: 'en-proceso',
    messages: [],
    sequenceUsed: true,
    lines: [
      {
        serviceId: null,
        name: 'Soporte técnico por hora',
        itemType: 'servicio',
        unitOfMeasure: 43,
        unitPrice: 4000,
        quantity: 1.5,
        itbisRate: 1,
        discount: null,
        discountAmount: 0,
        amount: 6000,
      },
    ],
    totals: {
      taxedByRate: { 1: 6000, 2: 0, 3: 0 },
      exempt: 0,
      taxedTotal: 6000,
      itbisByRate: { 1: 1080, 2: 0, 3: 0 },
      itbisTotal: 1080,
      total: 7080,
    },
    ...overrides,
  }
}
