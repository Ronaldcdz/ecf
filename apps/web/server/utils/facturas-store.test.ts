/**
 * The rules of the mock /api/facturas routes (odd/tasks/crear-factura-31-32.md S11, S14; ADRs 0055, 0144).
 * Every test builds its own stores, so none of them sees another one's changes.
 */
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { invoiceSchema } from '@ecf/shared'
import { createClientesStore } from './clientes-store'
import { SEED_CLIENTES } from './clientes-seed'
import { createFacturasStore } from './facturas-store'
import { createServiciosStore } from './servicios-store'
import { SEED_SERVICIOS } from './servicios-seed'

const CLIENTE = SEED_CLIENTES[0]!
const missingId = '00000000-0000-4000-8000-000000000000'

function freshStores() {
  const clientes = createClientesStore(SEED_CLIENTES)
  const servicios = createServiciosStore(SEED_SERVICIOS)
  const facturas = createFacturasStore({
    clientes,
    servicios,
    sequenceAuthorizedOn: '2026-11-20',
  })
  return { clientes, servicios, facturas }
}

function line(overrides: Record<string, unknown> = {}) {
  return {
    serviceId: null,
    name: 'Soporte técnico por hora',
    itemType: 'servicio',
    unitPrice: 4000,
    quantity: 1.5,
    itbisRate: 1,
    discount: null,
    saveToCatalog: false,
    ...overrides,
  }
}

function invoice(overrides: Record<string, unknown> = {}) {
  return {
    type: 31,
    issueDate: '2026-12-04',
    incomeType: 1,
    clienteId: CLIENTE.id,
    paymentType: 1,
    paymentMethod: null,
    paymentDueDate: null,
    lines: [line()],
    ...overrides,
  }
}

beforeEach(() => {
  vi.useFakeTimers()
  vi.setSystemTime(new Date('2026-12-04T14:00:00Z'))
})
afterEach(() => vi.useRealTimers())

describe('POST /api/facturas: emitting an invoice (S14)', () => {
  it('answers 201 with an invoice that passes the shared response schema', () => {
    const result = freshStores().facturas.create(invoice())
    expect(result.status).toBe(201)
    expect(invoiceSchema.safeParse(result.body).success).toBe(true)
  })

  it('recomputes the totals with the shared functions (S6): 4,000 × 1.5 + 18 % ITBIS = 7,080', () => {
    const result = freshStores().facturas.create(invoice())
    if (result.status !== 201) throw new Error('expected 201')
    expect(result.body.totals).toEqual({
      taxedByRate: { 1: 6000, 2: 0, 3: 0 },
      exempt: 0,
      taxedTotal: 6000,
      itbisByRate: { 1: 1080, 2: 0, 3: 0 },
      itbisTotal: 1080,
      total: 7080,
    })
    expect(result.body.lines[0]).toMatchObject({
      discountAmount: 0,
      amount: 6000,
    })
  })

  it('copies the buyer from the client, so later edits to the client do not change the e-CF', () => {
    const result = freshStores().facturas.create(invoice())
    if (result.status !== 201) throw new Error('expected 201')
    expect(result.body.buyer).toEqual({
      id: CLIENTE.id,
      documentType: CLIENTE.documentType,
      documentNumber: CLIENTE.documentNumber,
      businessName: CLIENTE.businessName,
    })
  })

  it('emits an e-CF 32 without a client with no buyer', () => {
    const result = freshStores().facturas.create(
      invoice({ type: 32, clienteId: null }),
    )
    if (result.status !== 201) throw new Error('expected 201')
    expect(result.body.buyer).toBeNull()
  })

  it('answers 400 with the errors of each field, with the line path (S8–S10)', () => {
    const result = freshStores().facturas.create(
      invoice({ clienteId: null, lines: [line({ quantity: 0 })] }),
    )
    expect(result).toEqual({
      status: 400,
      body: {
        clienteId: ['Elige el cliente.'],
        'lines.0.quantity': ['La cantidad debe ser mayor que 0.'],
      },
    })
  })

  it('reads a body that is not an object as an object with every field missing', () => {
    const result = freshStores().facturas.create('hola')
    expect(result.status).toBe(400)
    expect(result.body).toHaveProperty('type')
    expect(result.body).toHaveProperty('lines')
  })

  it('answers 400 when the client does not exist', () => {
    const result = freshStores().facturas.create(
      invoice({ clienteId: missingId }),
    )
    expect(result).toEqual({
      status: 400,
      body: { clienteId: ['Ese cliente ya no existe.'] },
    })
  })
})

describe('the e-NCF sequence (S14; Informe §7; ADR 0055)', () => {
  it('gives each type its own sequence, from 1, with no gaps or repeats', () => {
    const { facturas } = freshStores()
    const encfs = [
      facturas.create(invoice()),
      facturas.create(invoice({ type: 32 })),
      facturas.create(invoice()),
      facturas.create(invoice({ type: 32 })),
    ].map((result) => (result.status === 201 ? result.body.encf : null))
    expect(encfs).toEqual([
      'E310000000001',
      'E320000000001',
      'E310000000002',
      'E320000000002',
    ])
  })

  it('does not use a number when the invoice is rejected', () => {
    const { facturas } = freshStores()
    facturas.create(invoice({ clienteId: null }))
    const result = facturas.create(invoice())
    expect(result.status === 201 && result.body.encf).toBe('E310000000001')
  })

  it('sets the sequence expiry on 31 to 31 December of the year after its authorization', () => {
    const result = freshStores().facturas.create(invoice())
    expect(result.status === 201 && result.body.sequenceExpiresOn).toBe(
      '2027-12-31',
    )
  })

  it('leaves the sequence expiry empty on 32 (not allowed, Formato p. 5)', () => {
    const result = freshStores().facturas.create(invoice({ type: 32 }))
    expect(result.status === 201 && result.body.sequenceExpiresOn).toBeNull()
  })
})

describe('saving typed lines in the catalog (S11; ADR 0144)', () => {
  it('creates a service for each marked line and links the line to it', () => {
    const { facturas, servicios } = freshStores()
    const before = servicios.list().body.length
    const result = facturas.create(
      invoice({
        lines: [
          line({
            name: 'Instalación de cámaras',
            itemType: 'bien',
            saveToCatalog: true,
          }),
          line(),
        ],
      }),
    )
    if (result.status !== 201) throw new Error('expected 201')

    const created = servicios
      .list()
      .body.find((s) => s.name === 'Instalación de cámaras')
    expect(servicios.list().body).toHaveLength(before + 1)
    expect(created).toMatchObject({
      itemType: 'bien',
      unitPrice: 4000,
      itbisRate: 1,
    })
    expect(result.body.lines[0]?.serviceId).toBe(created?.id)
    expect(result.body.lines[1]?.serviceId).toBeNull()
  })

  it('creates no service when the invoice is rejected', () => {
    const { facturas, servicios } = freshStores()
    const before = servicios.list().body.length
    facturas.create(
      invoice({ clienteId: missingId, lines: [line({ saveToCatalog: true })] }),
    )
    expect(servicios.list().body).toHaveLength(before)
  })
})

describe('GET /api/facturas/:id', () => {
  it('answers 200 with an emitted invoice', () => {
    const { facturas } = freshStores()
    const created = facturas.create(invoice())
    if (created.status !== 201) throw new Error('expected 201')
    expect(facturas.get(created.body.id)).toEqual({
      status: 200,
      body: created.body,
    })
  })

  it('answers 404 for an id that does not exist', () => {
    expect(freshStores().facturas.get(missingId)).toEqual({
      status: 404,
      body: { message: 'No existe esa factura.' },
    })
  })

  it('hands out copies: changing a returned invoice does not change the stored one', () => {
    const { facturas } = freshStores()
    const created = facturas.create(invoice())
    if (created.status !== 201) throw new Error('expected 201')
    created.body.lines[0]!.name = 'Cambiado'
    const again = facturas.get(created.body.id)
    expect(again.status === 200 && again.body.lines[0]?.name).toBe(
      'Soporte técnico por hora',
    )
  })
})
