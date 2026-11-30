/**
 * The typed client of the /api/clientes routes (S12, ADR 0077 for the pattern). It turns the
 * answers of the routes into clients or into a `ClientesError` the page and the form can show.
 */
import { describe, expect, it } from 'vitest'
import {
  ClientesError,
  createCliente,
  listClientes,
  updateCliente,
} from './clientes-request'

const saved = {
  id: '00000000-0000-4000-8000-000000000001',
  documentType: 'rnc',
  documentNumber: '101123456',
  businessName: 'Ferretería El Progreso SRL',
  email: null,
  address: null,
  province: null,
  municipality: null,
} as const

const input = {
  documentType: 'rnc',
  documentNumber: '101123456',
  businessName: 'Ferretería El Progreso SRL',
} as const

/** A fake of `$fetch` that fails like the real one: an error with `status` and `data`. */
function failingWith(status: number, data: unknown) {
  return () =>
    Promise.reject(Object.assign(new Error(`HTTP ${status}`), { status, data }))
}

async function failureOf(promise: Promise<unknown>): Promise<ClientesError> {
  const error = await promise.then(
    () => null,
    (reason: unknown) => reason,
  )
  expect(error).toBeInstanceOf(ClientesError)
  return error as ClientesError
}

describe('listClientes', () => {
  it('asks GET /api/clientes', async () => {
    const calls: unknown[][] = []
    const fetcher = (url: string, options: unknown) => {
      calls.push([url, options])
      return Promise.resolve([saved])
    }

    await listClientes(fetcher)

    expect(calls).toEqual([['/api/clientes', { method: 'GET' }]])
  })

  it('gives the clients when the route answers 200', async () => {
    expect(await listClientes(() => Promise.resolve([saved]))).toEqual([saved])
  })

  it('fails as "unknown" when the answer is not a list of clients', async () => {
    const error = await failureOf(listClientes(() => Promise.resolve({ x: 1 })))
    expect(error.kind).toBe('unknown')
    expect(error.message).toBe(
      'No pudimos cargar los clientes. Inténtalo de nuevo.',
    )
  })

  it('fails as "unknown" when a client in the list breaks the saved-client rules', async () => {
    const broken = { ...saved, documentNumber: '12' }
    const error = await failureOf(listClientes(() => Promise.resolve([broken])))
    expect(error.kind).toBe('unknown')
  })

  it('fails as "unknown" when the request fails', async () => {
    const error = await failureOf(listClientes(failingWith(500, undefined)))
    expect(error.kind).toBe('unknown')
  })
})

describe('createCliente', () => {
  it('posts the data to /api/clientes', async () => {
    const calls: unknown[][] = []
    const fetcher = (url: string, options: unknown) => {
      calls.push([url, options])
      return Promise.resolve(saved)
    }

    await createCliente(input, fetcher)

    expect(calls).toEqual([['/api/clientes', { method: 'POST', body: input }]])
  })

  it('gives the saved client when the route answers 201', async () => {
    expect(await createCliente(input, () => Promise.resolve(saved))).toEqual(
      saved,
    )
  })

  it('fails as "validation" with the messages of each field when the route answers 400', async () => {
    const fieldErrors = {
      documentNumber: ['Ya existe un cliente con este RNC.'],
    }
    const error = await failureOf(
      createCliente(input, failingWith(400, fieldErrors)),
    )
    expect(error.kind).toBe('validation')
    expect(error.fieldErrors).toEqual(fieldErrors)
  })

  it('fails as "unknown" when a 400 answer does not have the { campo: [mensajes] } shape', async () => {
    const error = await failureOf(
      createCliente(input, failingWith(400, 'nope')),
    )
    expect(error.kind).toBe('unknown')
    expect(error.message).toBe(
      'No pudimos guardar el cliente. Inténtalo de nuevo.',
    )
  })

  it('fails as "unknown" when a 201 answer is not a saved client', async () => {
    const error = await failureOf(
      createCliente(input, () => Promise.resolve({ id: 1 })),
    )
    expect(error.kind).toBe('unknown')
  })

  it('fails as "unknown" when the request fails', async () => {
    const error = await failureOf(
      createCliente(input, failingWith(500, undefined)),
    )
    expect(error.kind).toBe('unknown')
  })
})

describe('updateCliente', () => {
  it('puts the data to /api/clientes/:id', async () => {
    const calls: unknown[][] = []
    const fetcher = (url: string, options: unknown) => {
      calls.push([url, options])
      return Promise.resolve(saved)
    }

    await updateCliente(saved.id, input, fetcher)

    expect(calls).toEqual([
      [`/api/clientes/${saved.id}`, { method: 'PUT', body: input }],
    ])
  })

  it('gives the saved client when the route answers 200', async () => {
    expect(
      await updateCliente(saved.id, input, () => Promise.resolve(saved)),
    ).toEqual(saved)
  })

  it('fails as "validation" when the route answers 400', async () => {
    const fieldErrors = { email: ['Escribe un correo válido'] }
    const error = await failureOf(
      updateCliente(saved.id, input, failingWith(400, fieldErrors)),
    )
    expect(error.kind).toBe('validation')
    expect(error.fieldErrors).toEqual(fieldErrors)
  })

  it('fails as "not-found" with the message of the route when it answers 404', async () => {
    const error = await failureOf(
      updateCliente(
        saved.id,
        input,
        failingWith(404, { message: 'No existe ese cliente.' }),
      ),
    )
    expect(error.kind).toBe('not-found')
    expect(error.message).toBe('No existe ese cliente.')
  })

  it('fails as "unknown" when the request fails', async () => {
    const error = await failureOf(
      updateCliente(saved.id, input, failingWith(500, undefined)),
    )
    expect(error.kind).toBe('unknown')
  })
})
