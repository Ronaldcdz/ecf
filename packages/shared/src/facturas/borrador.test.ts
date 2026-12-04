import { describe, expect, it } from 'vitest'
import { invoiceDraftSchema } from './borrador'

const draft = {
  savedAt: '2026-12-03T20:15:00.000Z',
  header: {
    type: 31,
    issueDate: '2026-12-03',
    incomeType: 1,
    clienteId: null,
    paymentType: 1,
    paymentMethod: null,
    paymentDueDate: null,
  },
  lines: [
    {
      key: 'a',
      serviceId: null,
      name: '',
      itemType: 'servicio',
      quantityText: '1',
      priceText: '',
      discountType: 'percent',
      discountText: '',
      saveToCatalog: false,
    },
  ],
  discountsOn: false,
}

describe('invoiceDraftSchema (S12; ADR 0150)', () => {
  it('accepts a draft as the form leaves it, a line with no rate chosen included', () => {
    expect(invoiceDraftSchema.safeParse(draft).success).toBe(true)
  })

  it('rejects a value with another shape, so a broken draft counts as none', () => {
    expect(
      invoiceDraftSchema.safeParse({ ...draft, header: 'roto' }).success,
    ).toBe(false)
    expect(
      invoiceDraftSchema.safeParse({ ...draft, savedAt: 'ayer' }).success,
    ).toBe(false)
  })
})
