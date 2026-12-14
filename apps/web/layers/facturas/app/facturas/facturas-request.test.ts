/**
 * The typed client of the /api/facturas routes (S5, S14; same pattern as clientes and servicios). It turns
 * the answers of the routes into invoices or into a `FacturasError` the form and the emitted page can show.
 */
import { describe, expect, it, vi } from 'vitest'
import {
  emitFactura,
  FacturasError,
  getFactura,
  getInvoiceStatus,
  listFacturas,
} from './facturas-request'
import { emittedInvoice, INPUT } from './fixtures'

/** A fake of `$fetch` that fails like the real one: an error with `status` and `data`. */
function failingWith(status: number, data: unknown) {
  return () =>
    Promise.reject(Object.assign(new Error(`HTTP ${status}`), { status, data }))
}

async function failureOf(promise: Promise<unknown>): Promise<FacturasError> {
  const error = await promise.then(
    () => null,
    (reason: unknown) => reason,
  )
  if (!(error instanceof FacturasError))
    throw new Error('expected a FacturasError')
  return error
}

describe('emitFactura', () => {
  it('posts the form to /api/facturas and gives back the emitted invoice', async () => {
    const fetcher = vi.fn(() => Promise.resolve(emittedInvoice()))
    await expect(emitFactura(INPUT, fetcher)).resolves.toEqual(emittedInvoice())
    expect(fetcher).toHaveBeenCalledWith('/api/facturas', {
      method: 'POST',
      body: INPUT,
    })
  })

  it('turns a 400 into a validation error with the messages of each field, line paths included', async () => {
    const fieldErrors = {
      'lines.0.quantity': ['La cantidad debe ser mayor que 0.'],
    }
    const error = await failureOf(
      emitFactura(INPUT, failingWith(400, fieldErrors)),
    )
    expect(error.kind).toBe('validation')
    expect(error.message).toBe('Revisa los datos de la factura.')
    expect(error.fieldErrors).toEqual(fieldErrors)
  })

  it('gives a generic message for any other failure', async () => {
    const error = await failureOf(emitFactura(INPUT, failingWith(500, 'boom')))
    expect(error.kind).toBe('unknown')
    expect(error.message).toBe(
      'No pudimos emitir la factura. Inténtalo de nuevo.',
    )
  })

  it('rejects an answer that is not an emitted invoice', async () => {
    const error = await failureOf(
      emitFactura(INPUT, () => Promise.resolve({ id: 'x' })),
    )
    expect(error.kind).toBe('unknown')
  })
})

describe('getFactura', () => {
  it('gets one invoice by id, with the id encoded', async () => {
    const fetcher = vi.fn(() => Promise.resolve(emittedInvoice()))
    await expect(getFactura('a/b', fetcher)).resolves.toEqual(emittedInvoice())
    expect(fetcher).toHaveBeenCalledWith('/api/facturas/a%2Fb', {
      method: 'GET',
    })
  })

  it('turns a 404 into a not-found error with the message of the route', async () => {
    const error = await failureOf(
      getFactura('x', failingWith(404, { message: 'No existe esa factura.' })),
    )
    expect(error.kind).toBe('not-found')
    expect(error.message).toBe('No existe esa factura.')
  })

  it('gives a generic message for any other failure', async () => {
    const error = await failureOf(getFactura('x', failingWith(500, null)))
    expect(error.kind).toBe('unknown')
    expect(error.message).toBe(
      'No pudimos cargar la factura. Inténtalo de nuevo.',
    )
  })
})

describe('listFacturas (listado S4; ADR 0158)', () => {
  const LIST = {
    items: [
      {
        id: '5b7e9c1d-2a3f-4e6b-8c0d-9e1f2a3b4c5d',
        encf: 'E310000000001',
        type: 31,
        issueDate: '2026-12-04',
        buyerName: 'Ferretería El Progreso SRL',
        total: 7080,
        status: 'en-proceso',
      },
    ],
    total: 1,
    totalUnfiltered: 25,
  }
  const QUERY = {
    page: 2,
    from: '2026-11-01',
    to: null,
    clienteId: null,
    type: [31, 32],
    status: [],
  } as const

  it('sends the filters and the page as query params, only those that are set', async () => {
    const fetcher = vi.fn(() => Promise.resolve(LIST))
    await expect(
      listFacturas({ ...QUERY, type: [...QUERY.type], status: [] }, fetcher),
    ).resolves.toEqual(LIST)
    expect(fetcher).toHaveBeenCalledWith('/api/facturas', {
      method: 'GET',
      query: { page: '2', from: '2026-11-01', type: ['31', '32'] },
    })
  })

  it('a failure gives the generic list message', async () => {
    const error = await failureOf(
      listFacturas(
        { ...QUERY, type: [], status: [] },
        failingWith(500, 'boom'),
      ),
    )
    expect(error.kind).toBe('unknown')
    expect(error.message).toBe(
      'No pudimos cargar las facturas. Inténtalo de nuevo.',
    )
  })

  it('an answer that does not match the shared schema is a failure too', async () => {
    const error = await failureOf(
      listFacturas({ ...QUERY, type: [], status: [] }, () =>
        Promise.resolve({ items: 'x' }),
      ),
    )
    expect(error.message).toBe(
      'No pudimos cargar las facturas. Inténtalo de nuevo.',
    )
  })
})

describe('getInvoiceStatus', () => {
  const answer = { status: 'aceptado', messages: [], sequenceUsed: true }

  it('gets the estado of one invoice, with the id encoded', async () => {
    const fetcher = vi.fn(() => Promise.resolve(answer))

    await expect(getInvoiceStatus('a/b', fetcher)).resolves.toEqual(answer)
    expect(fetcher).toHaveBeenCalledWith('/api/facturas/a%2Fb/estado', {
      method: 'GET',
      retry: 0,
    })
  })

  it.each([
    ['a failed request', failingWith(500, {})],
    ['an answer without the contract', () => Promise.resolve({ status: 'x' })],
  ])('throws a FacturasError on %s', async (_case, fetcher) => {
    const error = await failureOf(getInvoiceStatus('1', fetcher))

    expect(error.message).toBe('No pudimos consultar el estado.')
    expect(error.cause).toBeDefined()
  })
})
