/**
 * The rules of the mock /api/facturas routes (odd/tasks/crear-factura-31-32.md S11, S14; ADRs 0055, 0144).
 * Every test builds its own stores, so none of them sees another one's changes.
 */
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import {
  invoiceListSchema,
  invoiceSchema,
  invoiceStatusSchema,
} from '@ecf/shared'
import type { InvoiceStatus } from '@ecf/shared'
import { createClientesStore } from './clientes-store'
import { SEED_CLIENTES } from './clientes-seed'
import { facturasSeed } from './facturas-seed'
import type { FacturaSeed } from './facturas-seed'
import { createFacturasStore } from './facturas-store'
import { createServiciosStore } from './servicios-store'
import { SEED_SERVICIOS } from './servicios-seed'

const CLIENTE = SEED_CLIENTES[0]!
const missingId = '00000000-0000-4000-8000-000000000000'

function freshStores(seed: readonly FacturaSeed[] = []) {
  const clientes = createClientesStore(SEED_CLIENTES)
  const servicios = createServiciosStore(SEED_SERVICIOS)
  const facturas = createFacturasStore({
    clientes,
    servicios,
    sequenceAuthorizedOn: '2026-11-20',
    seed,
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
    unitOfMeasure: null,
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

  it('keeps the unit of measure on the emitted line and gives it to the saved service (ADR 0210)', () => {
    const { facturas, servicios } = freshStores()
    const result = facturas.create(
      invoice({
        lines: [
          line({
            name: 'Alquiler de equipo',
            unitOfMeasure: 43,
            saveToCatalog: true,
          }),
          line(),
        ],
      }),
    )
    if (result.status !== 201) throw new Error('expected 201')

    expect(result.body.lines[0]?.unitOfMeasure).toBe(43)
    expect(result.body.lines[1]?.unitOfMeasure).toBeNull()
    expect(
      servicios.list().body.find((s) => s.name === 'Alquiler de equipo')
        ?.unitOfMeasure,
    ).toBe(43)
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

describe('a new invoice is "en proceso" (ADR 0172)', () => {
  it('waits for the DGII answer, so it is emitted with estado "en-proceso"', () => {
    const result = freshStores().facturas.create(invoice())
    expect(result.status === 201 && result.body.status).toBe('en-proceso')
  })
})

// A seed entry for the list tests; each test changes only what it checks.
function seeded(
  issueDate: string,
  overrides: Record<string, unknown> = {},
  status: InvoiceStatus = 'aceptado',
): FacturaSeed {
  return {
    id: crypto.randomUUID(),
    input: invoice({ issueDate, ...overrides }) as FacturaSeed['input'],
    status,
  }
}

const OTHER_CLIENTE = SEED_CLIENTES[1]!

describe('the seed (S14; ADR 0173)', () => {
  it('starts the store with the 25 sample invoices, each one valid', () => {
    const { facturas } = freshStores(facturasSeed('2026-12-04'))
    const list = facturas.list({}).body
    expect(list.totalUnfiltered).toBe(25)
    expect(invoiceListSchema.safeParse(list).success).toBe(true)
  })

  // Two servers (or one before and after a restart) answer the same link (ADR 0215).
  it('a sample invoice opens with the same id in every store; an emitted one gets a new id', () => {
    const [sample] = facturasSeed('2026-12-04')
    const before = freshStores(facturasSeed('2026-12-04')).facturas
    const after = freshStores(facturasSeed('2026-12-04')).facturas
    const opened = before.get(sample!.id)
    expect(opened.status).toBe(200)
    expect(after.get(sample!.id)).toEqual(opened)

    const created = before.create(invoice())
    if (created.status !== 201) throw new Error('expected 201')
    expect(after.get(created.body.id).status).toBe(404)
  })

  it('keeps the estado of each sample invoice', () => {
    const { facturas } = freshStores([seeded('2026-12-01', {}, 'rechazado')])
    expect(facturas.list({}).body.items[0]?.status).toBe('rechazado')
  })

  it('numbers the sample invoices oldest first, and a new invoice continues after them', () => {
    const { facturas } = freshStores([
      seeded('2026-12-03'),
      seeded('2026-11-15'),
    ])
    const encfs = facturas.list({}).body.items.map((item) => item.encf)
    expect(encfs).toEqual(['E310000000002', 'E310000000001'])
    const created = facturas.create(invoice())
    expect(created.status === 201 && created.body.encf).toBe('E310000000003')
  })
})

describe('GET /api/facturas: the list (S4, S5; ADRs 0158, 0160, 0163)', () => {
  it('without filters: every invoice, newest first, 10 per page', () => {
    const seed = Array.from({ length: 12 }, (_, i) =>
      seeded(`2026-11-${String(i + 1).padStart(2, '0')}`),
    )
    const { facturas } = freshStores(seed)
    const first = facturas.list({}).body
    expect(first.items).toHaveLength(10)
    expect(first.items[0]?.issueDate).toBe('2026-11-12')
    expect(first.total).toBe(12)
    expect(first.totalUnfiltered).toBe(12)

    const second = facturas.list({ page: '2' }).body
    expect(second.items.map((item) => item.issueDate)).toEqual([
      '2026-11-02',
      '2026-11-01',
    ])
  })

  it('on the same day, the invoice emitted last comes first', () => {
    const { facturas } = freshStores([seeded('2026-12-01')])
    const created = facturas.create(invoice({ issueDate: '2026-12-01' }))
    if (created.status !== 201) throw new Error('expected 201')
    expect(facturas.list({}).body.items[0]?.id).toBe(created.body.id)
  })

  it('a page after the last one is empty but keeps the totals', () => {
    const { facturas } = freshStores([seeded('2026-12-01')])
    expect(facturas.list({ page: '5' }).body).toEqual({
      items: [],
      total: 1,
      totalUnfiltered: 1,
    })
  })

  it('each item is the summary the table shows (ADR 0179)', () => {
    const { facturas } = freshStores([
      seeded('2026-12-02', { type: 32, clienteId: null }, 'en-proceso'),
    ])
    const [item] = facturas.list({}).body.items
    expect(item).toEqual({
      id: expect.any(String),
      encf: 'E320000000001',
      type: 32,
      issueDate: '2026-12-02',
      buyerName: null,
      total: 7080,
      status: 'en-proceso',
    })
  })

  it('an invoice with a client shows the razón social copied when it was emitted', () => {
    const { facturas } = freshStores([seeded('2026-12-02')])
    expect(facturas.list({}).body.items[0]?.buyerName).toBe(
      SEED_CLIENTES[0]!.businessName,
    )
  })
})

describe('GET /api/facturas: filters (S1, S7–S9; ADRs 0162, 0164, 0165)', () => {
  const seed = [
    seeded('2026-11-10', {}, 'aceptado'),
    seeded('2026-11-20', { type: 32, clienteId: null }, 'rechazado'),
    seeded('2026-11-30', { clienteId: OTHER_CLIENTE.id }, 'en-proceso'),
    seeded('2026-12-03', { type: 32 }, 'aceptado-condicional'),
  ]
  const datesOf = (query: Record<string, string | string[]>) =>
    freshStores(seed)
      .facturas.list(query)
      .body.items.map((item) => item.issueDate)

  it('from and to are inclusive', () => {
    expect(datesOf({ from: '2026-11-20', to: '2026-11-30' })).toEqual([
      '2026-11-30',
      '2026-11-20',
    ])
  })

  it('only from, or only to, leaves the other side open', () => {
    expect(datesOf({ from: '2026-11-30' })).toEqual([
      '2026-12-03',
      '2026-11-30',
    ])
    expect(datesOf({ to: '2026-11-10' })).toEqual(['2026-11-10'])
  })

  it('filters by the client id', () => {
    expect(datesOf({ clienteId: OTHER_CLIENTE.id })).toEqual(['2026-11-30'])
  })

  it('tipo and estado accept several values', () => {
    expect(datesOf({ type: '32' })).toEqual(['2026-12-03', '2026-11-20'])
    expect(datesOf({ status: ['aceptado', 'rechazado'] })).toEqual([
      '2026-11-20',
      '2026-11-10',
    ])
  })

  it('combines every filter', () => {
    expect(
      datesOf({
        type: '32',
        status: 'aceptado-condicional',
        from: '2026-12-01',
      }),
    ).toEqual(['2026-12-03'])
  })

  it('the filtered total changes; the total without filters does not', () => {
    const body = freshStores(seed).facturas.list({ type: '32' }).body
    expect(body.total).toBe(2)
    expect(body.totalUnfiltered).toBe(4)
  })

  it('no match: an empty page with total 0, so the page shows "Ninguna factura coincide" (S13)', () => {
    const body = freshStores(seed).facturas.list({ from: '2026-12-04' }).body
    expect(body).toEqual({ items: [], total: 0, totalUnfiltered: 4 })
  })

  it('ignores invalid values and applies the rest (ADR 0166)', () => {
    expect(
      datesOf({ type: ['33', '31'], status: 'anulado', page: 'x' }),
    ).toEqual(['2026-11-30', '2026-11-10'])
  })
})

// ADR 0190: what the detail asks while the invoice is "en proceso" (S5, S6; ADRs 0185, 0194).
describe('GET /api/facturas/:id/estado', () => {
  function emitted() {
    const { facturas } = freshStores()
    const created = facturas.create(invoice())
    if (created.status !== 201) throw new Error('expected 201')
    return { facturas, id: created.body.id }
  }

  it('answers only status, messages and sequenceUsed', () => {
    const { facturas, id } = emitted()

    const result = facturas.statusOf(id)

    expect(result).toEqual({
      status: 200,
      body: { status: 'en-proceso', messages: [], sequenceUsed: true },
    })
    expect(invoiceStatusSchema.safeParse(result.body).success).toBe(true)
  })

  it('stays "en proceso" until 5 seconds after the invoice was emitted', () => {
    const { facturas, id } = emitted()

    vi.advanceTimersByTime(4999)

    expect(facturas.statusOf(id).body).toMatchObject({ status: 'en-proceso' })
  })

  it('resolves to "aceptado" at 5 seconds', () => {
    const { facturas, id } = emitted()

    vi.advanceTimersByTime(5000)

    expect(facturas.statusOf(id).body).toEqual({
      status: 'aceptado',
      messages: [],
      sequenceUsed: true,
    })
  })

  it('keeps the answer: the invoice and the list show it afterwards', () => {
    const { facturas, id } = emitted()
    vi.advanceTimersByTime(5000)

    facturas.statusOf(id)

    expect(facturas.get(id).body).toMatchObject({ status: 'aceptado' })
    expect(facturas.list({}).body.items[0]?.status).toBe('aceptado')
  })

  // So the list and its estado filter keep sample invoices "en proceso" until someone opens one.
  it('does not change an invoice nobody asked about', () => {
    const { facturas, id } = emitted()

    vi.advanceTimersByTime(60_000)

    expect(facturas.get(id).body).toMatchObject({ status: 'en-proceso' })
  })

  it('answers the messages of a rejected sample invoice and never changes it', () => {
    const messages = [{ code: 1, value: 'Mensaje de ejemplo' }]
    const { facturas } = freshStores([
      { ...seeded('2026-12-01', {}, 'rechazado'), messages },
    ])
    const id = facturas.list({}).body.items[0]!.id
    vi.advanceTimersByTime(60_000)

    expect(facturas.statusOf(id).body).toEqual({
      status: 'rechazado',
      messages,
      sequenceUsed: true,
    })
  })

  it('answers 404 for an id that does not exist', () => {
    expect(freshStores().facturas.statusOf(missingId)).toEqual({
      status: 404,
      body: { message: 'No existe esa factura.' },
    })
  })
})

describe('export and restore (S5, ADR 0225)', () => {
  function restoredFrom(source: ReturnType<typeof freshStores>) {
    const { invoices, lastSequence, sequenceAuthorizedOn } =
      source.facturas.exportState()
    return createFacturasStore({
      clientes: source.clientes,
      servicios: source.servicios,
      sequenceAuthorizedOn,
      saved: { invoices, lastSequence },
    })
  }

  it('keeps the invoices, their order, the numbering and the time of emission', () => {
    const source = freshStores(facturasSeed('2026-12-04'))
    const created = source.facturas.create(invoice())
    if (created.status !== 201) throw new Error('not created')

    const restored = restoredFrom(source)

    expect(restored.list({})).toEqual(source.facturas.list({}))
    expect(restored.exportState()).toEqual(source.facturas.exportState())
    const next = restored.create(invoice())
    expect(next.body).toMatchObject({
      encf: `E31${String(Number(created.body.encf.slice(3)) + 1).padStart(10, '0')}`,
    })
    vi.advanceTimersByTime(5000)
    expect(restored.statusOf(created.body.id).body).toMatchObject({
      status: 'aceptado',
    })
  })

  it('never shares what it stores with the exported state', () => {
    const { facturas } = freshStores()
    facturas.create(invoice())

    facturas.exportState().invoices[0]!.invoice.status = 'rechazado'

    expect(facturas.exportState().invoices[0]!.invoice.status).toBe(
      'en-proceso',
    )
  })
})
