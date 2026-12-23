/**
 * The demo backend in the browser (odd/tasks/publicar-demo-mvp.md S5; ADRs 0225, 0226, 0227).
 * Storage and clock are fakes. Most calls go through the request modules of the layers, which is
 * how the screens will use it.
 */
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import type { ClienteInput, InvoiceInput, ServicioInput } from '@ecf/shared'
import {
  createCliente,
  listClientes,
  updateCliente,
} from '../layers/clientes/app/clientes/clientes-request'
import {
  emitFactura,
  getFactura,
  getInvoiceStatus,
  listFacturas,
} from '../layers/facturas/app/facturas/facturas-request'
import {
  createServicio,
  listServicios,
  updateServicio,
} from '../layers/servicios/app/servicios/servicios-request'
import { SEED_CLIENTES } from './clientes-seed'
import { createDemoFetcher } from './demo-fetcher'
import { SEED_SERVICIOS } from './servicios-seed'

const KEY = 'ecf:demo:v1'
const START = Date.parse('2026-12-04T14:00:00Z')
const DAY_MS = 24 * 60 * 60 * 1000
const missingId = '00000000-0000-4000-8000-000000000000'

let time: number
const now = () => time

beforeEach(() => {
  time = START
  // The invoice rules refuse a date after the real today: pin it far after the injected clock.
  vi.useFakeTimers({ toFake: ['Date'] })
  vi.setSystemTime(new Date('2027-06-01T14:00:00Z'))
})
afterEach(() => {
  vi.useRealTimers()
  vi.unstubAllGlobals()
})

function fakeStorage() {
  const items = new Map<string, string>()
  return {
    items,
    getItem: vi.fn((key: string) => items.get(key) ?? null),
    setItem: vi.fn((key: string, value: string) => {
      items.set(key, value)
    }),
  }
}

/** A new instance over the storage: what a visitor gets after reloading the page. */
function open(storage: ReturnType<typeof fakeStorage>) {
  return createDemoFetcher({ storage, now, delay: () => Promise.resolve() })
}

function saved(storage: ReturnType<typeof fakeStorage>) {
  return JSON.parse(storage.items.get(KEY)!) as {
    version: number
    createdAt: number
    clientes: unknown[]
    servicios: unknown[]
    facturas: { invoices: { invoice: { id: string; status: string } }[] }
  }
}

const newCliente: ClienteInput = {
  documentType: 'rnc',
  documentNumber: '999888777',
  businessName: 'Cliente Nuevo SRL',
  email: '',
  address: '',
  province: '',
  municipality: '',
}

const newServicio: ServicioInput = {
  name: 'Auditoría anual',
  itemType: 'servicio',
  unitPrice: 9000,
  itbisRate: 1,
  description: '',
  unitOfMeasure: null,
}

function invoiceInput(overrides: Partial<InvoiceInput> = {}): InvoiceInput {
  return {
    type: 31,
    issueDate: '2026-12-04',
    incomeType: 1,
    clienteId: SEED_CLIENTES[0]!.id,
    paymentType: 1,
    paymentMethod: 1,
    paymentDueDate: null,
    lines: [
      {
        serviceId: null,
        name: 'Soporte técnico por hora',
        itemType: 'servicio',
        unitPrice: 4000,
        quantity: 1,
        itbisRate: 1,
        unitOfMeasure: null,
        discount: null,
        saveToCatalog: false,
      },
    ],
    ...overrides,
  }
}

const noFilters = {
  page: 1,
  from: null,
  to: null,
  clienteId: null,
  type: [],
  status: [],
}

/** The number at the end of an e-NCF. */
const sequenceOf = (encf: string) => Number(encf.slice(3))

describe('first use', () => {
  it('creates the sample data and saves it with its creation time', async () => {
    const storage = fakeStorage()
    const demo = open(storage)
    expect(storage.items.size).toBe(0)

    expect(await listClientes(demo)).toHaveLength(SEED_CLIENTES.length)
    expect(saved(storage)).toMatchObject({ version: 1, createdAt: START })
    expect(saved(storage).clientes).toHaveLength(SEED_CLIENTES.length)
    expect(saved(storage).servicios).toHaveLength(SEED_SERVICIOS.length)
    expect(saved(storage).facturas.invoices).toHaveLength(25)
    expect([...storage.items.keys()]).toEqual([KEY])
  })

  it('does not write again when an operation only reads', async () => {
    const storage = fakeStorage()
    const demo = open(storage)
    await listClientes(demo)
    await listServicios(demo)
    await listFacturas(noFilters, demo)

    expect(storage.setItem).toHaveBeenCalledTimes(1)
  })
})

describe('after reloading', () => {
  it('keeps the clients and services created and edited', async () => {
    const storage = fakeStorage()
    const demo = open(storage)
    const cliente = await createCliente(newCliente, demo)
    const servicio = await createServicio(newServicio, demo)
    await updateCliente(
      SEED_CLIENTES[0]!.id,
      { ...newCliente, documentNumber: '999888666', businessName: 'Editado' },
      demo,
    )
    await updateServicio(
      SEED_SERVICIOS[0]!.id,
      { ...newServicio, name: 'Editado' },
      demo,
    )

    const reloaded = open(storage)
    const clientes = await listClientes(reloaded)
    const servicios = await listServicios(reloaded)

    expect(clientes).toContainEqual(cliente)
    expect(servicios).toContainEqual(servicio)
    expect(clientes.find((c) => c.id === SEED_CLIENTES[0]!.id)).toMatchObject({
      businessName: 'Editado',
    })
    expect(servicios.find((s) => s.id === SEED_SERVICIOS[0]!.id)).toMatchObject(
      {
        name: 'Editado',
      },
    )
  })

  it('keeps the invoices and the services saved from their lines', async () => {
    const storage = fakeStorage()
    const line = { ...invoiceInput().lines[0]!, saveToCatalog: true }
    const emitted = await emitFactura(
      invoiceInput({ lines: [line] }),
      open(storage),
    )

    const reloaded = open(storage)

    expect(await getFactura(emitted.id, reloaded)).toEqual(emitted)
    expect((await listFacturas(noFilters, reloaded)).items[0]?.id).toBe(
      emitted.id,
    )
    expect((await listServicios(reloaded)).map((s) => s.id)).toContain(
      emitted.lines[0]!.serviceId,
    )
  })

  it('continues the e-NCF numbering of each type without repeating or skipping', async () => {
    const storage = fakeStorage()
    const first31 = await emitFactura(invoiceInput(), open(storage))
    const first32 = await emitFactura(invoiceInput({ type: 32 }), open(storage))
    const second31 = await emitFactura(invoiceInput(), open(storage))
    const second32 = await emitFactura(
      invoiceInput({ type: 32 }),
      open(storage),
    )

    expect(sequenceOf(second31.encf)).toBe(sequenceOf(first31.encf) + 1)
    expect(sequenceOf(second32.encf)).toBe(sequenceOf(first32.encf) + 1)
    expect(second31.sequenceExpiresOn).toBe(first31.sequenceExpiresOn)
  })

  it('still accepts an invoice "en proceso" and saves the accepted estado', async () => {
    const storage = fakeStorage()
    const emitted = await emitFactura(invoiceInput(), open(storage))

    time += 4999
    expect((await getInvoiceStatus(emitted.id, open(storage))).status).toBe(
      'en-proceso',
    )
    time += 1
    expect((await getInvoiceStatus(emitted.id, open(storage))).status).toBe(
      'aceptado',
    )

    expect(
      saved(storage).facturas.invoices.find(
        ({ invoice }) => invoice.id === emitted.id,
      )?.invoice.status,
    ).toBe('aceptado')
    expect((await getFactura(emitted.id, open(storage))).status).toBe(
      'aceptado',
    )
  })
})

describe('the data lasts 7 days from its creation (ADR 0227)', () => {
  it('is still there just before the limit and starts again exactly at it', async () => {
    const storage = fakeStorage()
    const emitted = await emitFactura(invoiceInput(), open(storage))
    const cliente = await createCliente(newCliente, open(storage))

    // Using it does not move the limit: it counts from the creation.
    time = START + 6 * DAY_MS
    await createServicio(newServicio, open(storage))
    time = START + 7 * DAY_MS - 1
    expect(await listClientes(open(storage))).toContainEqual(cliente)
    expect(saved(storage).createdAt).toBe(START)

    time = START + 7 * DAY_MS
    const demo = open(storage)
    expect(await listClientes(demo)).toHaveLength(SEED_CLIENTES.length)
    expect(await listServicios(demo)).toHaveLength(SEED_SERVICIOS.length)
    const list = await listFacturas(noFilters, demo)
    expect(list.totalUnfiltered).toBe(25)
    // The sample invoices are dated from the day they are created again.
    expect(list.items[0]?.issueDate).toBe('2026-12-11')
    expect(saved(storage).createdAt).toBe(time)
    // The numbering starts again with the data.
    expect((await emitFactura(invoiceInput(), demo)).encf).toBe(emitted.encf)
  })

  it('counts from the corrected clock when it was created with the clock ahead', async () => {
    const storage = fakeStorage()
    time = START + 30 * DAY_MS
    const cliente = await createCliente(newCliente, open(storage))

    // The visitor corrects the clock: nothing is lost, and the 7 days start now.
    time = START
    expect(await listClientes(open(storage))).toContainEqual(cliente)
    expect(saved(storage).createdAt).toBe(START)

    time = START + 7 * DAY_MS
    expect(await listClientes(open(storage))).toHaveLength(SEED_CLIENTES.length)
  })
})

describe('damaged data starts again instead of failing', () => {
  async function validSnapshot(): Promise<Record<string, unknown>> {
    const storage = fakeStorage()
    await createCliente(newCliente, open(storage))
    return JSON.parse(storage.items.get(KEY)!) as Record<string, unknown>
  }

  it.each([
    ['corrupt JSON', () => '{"version":1,'],
    ['not an object', () => 'null'],
    [
      'a missing part',
      async () =>
        JSON.stringify({ ...(await validSnapshot()), facturas: undefined }),
    ],
    [
      'a wrong value inside',
      async () =>
        JSON.stringify({ ...(await validSnapshot()), clientes: [{ id: 1 }] }),
    ],
    [
      'another version',
      async () => JSON.stringify({ ...(await validSnapshot()), version: 2 }),
    ],
  ])('%s', async (_case, text) => {
    const storage = fakeStorage()
    storage.items.set(KEY, await text())

    expect(await listClientes(open(storage))).toHaveLength(SEED_CLIENTES.length)
    expect(saved(storage)).toMatchObject({ version: 1, createdAt: START })
    expect(saved(storage).clientes).toHaveLength(SEED_CLIENTES.length)
  })
})

describe('two instances over the same storage (two tabs)', () => {
  it('do not overwrite each other or repeat an e-NCF', async () => {
    const storage = fakeStorage()
    const one = open(storage)
    const two = open(storage)
    await listClientes(one)
    await listClientes(two)

    const a = await createCliente(newCliente, one)
    const b = await createCliente(
      { ...newCliente, documentNumber: '999888666' },
      two,
    )
    const first = await emitFactura(invoiceInput(), one)
    const second = await emitFactura(invoiceInput(), two)

    expect(sequenceOf(second.encf)).toBe(sequenceOf(first.encf) + 1)
    const ids = (await listClientes(one)).map((c) => c.id)
    expect(ids).toContain(a.id)
    expect(ids).toContain(b.id)
    expect((await listFacturas(noFilters, one)).totalUnfiltered).toBe(27)
  })
})

describe('a rejected change', () => {
  const duplicate = {
    ...newCliente,
    documentNumber: SEED_CLIENTES[1]!.documentNumber,
  }
  it.each([
    ['POST', '/api/clientes', {}, 400],
    ['POST', '/api/clientes', duplicate, 400],
    ['PUT', `/api/clientes/${SEED_CLIENTES[0]!.id}`, duplicate, 400],
    ['PUT', `/api/clientes/${missingId}`, newCliente, 404],
    ['POST', '/api/servicios', {}, 400],
    ['PUT', `/api/servicios/${SEED_SERVICIOS[0]!.id}`, {}, 400],
    ['PUT', `/api/servicios/${missingId}`, newServicio, 404],
    ['POST', '/api/facturas', {}, 400],
    [
      'POST',
      '/api/facturas',
      // A line to save in the catalog must not be saved when the invoice is rejected.
      invoiceInput({
        clienteId: missingId,
        lines: [{ ...invoiceInput().lines[0]!, saveToCatalog: true }],
      }),
      400,
    ],
  ] as const)(
    '%s %s (case %#) leaves the saved data exactly as it was',
    async (method, url, body, status) => {
      const storage = fakeStorage()
      const demo = open(storage)
      await listClientes(demo)
      const before = storage.items.get(KEY)

      await expect(demo(url, { method, body })).rejects.toMatchObject({
        status,
        data: expect.any(Object),
      })
      expect(storage.items.get(KEY)).toBe(before)
      expect(storage.setItem).toHaveBeenCalledTimes(1)
    },
  )
})

describe('when the storage throws', () => {
  const blocked = () => {
    throw new Error('SecurityError')
  }

  async function keepsWorking(demo: ReturnType<typeof createDemoFetcher>) {
    const cliente = await createCliente(newCliente, demo)
    const first = await emitFactura(invoiceInput(), demo)
    const second = await emitFactura(invoiceInput(), demo)

    expect(await listClientes(demo)).toContainEqual(cliente)
    expect(await getFactura(first.id, demo)).toEqual(first)
    expect(sequenceOf(second.encf)).toBe(sequenceOf(first.encf) + 1)
  }

  it('blocked: works in memory', async () => {
    await keepsWorking(
      open({
        items: new Map(),
        getItem: vi.fn(blocked),
        setItem: vi.fn(blocked),
      }),
    )
  })

  it('full: keeps what could not be saved instead of the older saved data', async () => {
    const storage = fakeStorage()
    const demo = open(storage)
    await listClientes(demo)
    storage.setItem.mockImplementation(() => {
      throw new Error('QuotaExceededError')
    })

    await keepsWorking(demo)
  })

  it('the browser refuses `localStorage` itself: works in memory', async () => {
    vi.stubGlobal('window', {
      get localStorage(): Storage {
        throw new Error('SecurityError')
      },
    })

    await keepsWorking(
      createDemoFetcher({ now, delay: () => Promise.resolve() }),
    )
  })
})

describe('the answers of the routes', () => {
  it('gives the request modules the field messages of a 400 and the message of a 404', async () => {
    const demo = open(fakeStorage())

    await expect(
      createCliente(
        { ...newCliente, documentNumber: SEED_CLIENTES[0]!.documentNumber },
        demo,
      ),
    ).rejects.toMatchObject({
      kind: 'validation',
      fieldErrors: { documentNumber: ['Ya existe un cliente con este RNC.'] },
    })
    await expect(
      updateServicio(missingId, newServicio, demo),
    ).rejects.toMatchObject({
      kind: 'not-found',
      message: 'No existe ese servicio.',
    })
    await expect(getFactura(missingId, demo)).rejects.toMatchObject({
      kind: 'not-found',
      message: 'No existe esa factura.',
    })
    await expect(
      demo(`/api/facturas/${missingId}/estado`, { method: 'GET' }),
    ).rejects.toMatchObject({
      status: 404,
      data: { message: 'No existe esa factura.' },
    })
  })

  it('reads the list query', async () => {
    const demo = open(fakeStorage())
    const list = await listFacturas(
      { ...noFilters, type: [32], status: ['rechazado'] },
      demo,
    )

    expect(list.total).toBe(1)
    expect(list.items[0]).toMatchObject({ type: 32, status: 'rechazado' })
    expect(list.totalUnfiltered).toBe(25)
  })

  it('answers 404 to a path or method no route has', async () => {
    const demo = open(fakeStorage())

    await expect(demo('/api/otra', { method: 'GET' })).rejects.toMatchObject({
      status: 404,
    })
    await expect(
      demo('/api/facturas', { method: 'PUT' }),
    ).rejects.toMatchObject({ status: 404 })
  })

  it('takes the same 600 ms as the routes', async () => {
    vi.useFakeTimers()
    const demo = createDemoFetcher({ storage: fakeStorage(), now })
    for (const url of ['/api/clientes', '/api/servicios', '/api/facturas']) {
      const answered = vi.fn()
      void demo(url, { method: 'GET' }).then(answered)

      await vi.advanceTimersByTimeAsync(599)
      expect(answered).not.toHaveBeenCalled()
      await vi.advanceTimersByTimeAsync(1)
      expect(answered).toHaveBeenCalled()
    }
  })

  it('does not touch localStorage when the module is imported', async () => {
    const read = vi.fn(() => fakeStorage())
    vi.stubGlobal('window', {
      get localStorage() {
        return read()
      },
    })
    vi.resetModules()

    const { demoFetcher } = await import('./demo-fetcher')
    expect(read).not.toHaveBeenCalled()

    vi.useFakeTimers()
    const answer = demoFetcher('/api/clientes', { method: 'GET' })
    await vi.advanceTimersByTimeAsync(600)
    await answer
    expect(read).toHaveBeenCalled()
  })
})
