/**
 * The typed client of the /api/servicios routes (S1, S13; same pattern as clientes). It turns the
 * answers of the routes into services or into a `ServiciosError` the page and the form can show.
 */
import { describe, expect, it } from 'vitest'
import {
  ServiciosError,
  createServicio,
  listServicios,
  updateServicio,
} from './servicios-request'

const saved = {
  id: '00000000-0000-4000-9000-000000000001',
  name: 'Consultoría contable por hora',
  itemType: 'servicio',
  unitPrice: 2500,
  itbisRate: 1,
  description: null,
  unitOfMeasure: 19,
} as const

const input = {
  name: 'Consultoría contable por hora',
  itemType: 'servicio',
  unitPrice: 2500,
  itbisRate: 1,
  unitOfMeasure: 19,
} as const

/** A fake of `$fetch` that fails like the real one: an error with `status` and `data`. */
function failingWith(status: number, data: unknown) {
  return () =>
    Promise.reject(Object.assign(new Error(`HTTP ${status}`), { status, data }))
}

async function failureOf(promise: Promise<unknown>): Promise<ServiciosError> {
  const error = await promise.then(
    () => null,
    (reason: unknown) => reason,
  )
  expect(error).toBeInstanceOf(ServiciosError)
  return error as ServiciosError
}

describe('listServicios', () => {
  it('asks GET /api/servicios', async () => {
    const calls: unknown[][] = []
    const fetcher = (url: string, options: unknown) => {
      calls.push([url, options])
      return Promise.resolve([saved])
    }

    await listServicios(fetcher)

    expect(calls).toEqual([['/api/servicios', { method: 'GET' }]])
  })

  it('gives the services when the route answers 200', async () => {
    expect(await listServicios(() => Promise.resolve([saved]))).toEqual([saved])
  })

  it('fails as "unknown" when the answer is not a list of services', async () => {
    const error = await failureOf(
      listServicios(() => Promise.resolve({ x: 1 })),
    )
    expect(error.kind).toBe('unknown')
    expect(error.message).toBe(
      'No pudimos cargar los servicios. Inténtalo de nuevo.',
    )
  })

  it('fails as "unknown" when a service in the list breaks the saved-service rules', async () => {
    const broken = { ...saved, unitPrice: -1 }
    const error = await failureOf(
      listServicios(() => Promise.resolve([broken])),
    )
    expect(error.kind).toBe('unknown')
  })

  it('fails as "unknown" when the request fails', async () => {
    const error = await failureOf(listServicios(failingWith(500, undefined)))
    expect(error.kind).toBe('unknown')
  })
})

describe('createServicio', () => {
  it('posts the data to /api/servicios', async () => {
    const calls: unknown[][] = []
    const fetcher = (url: string, options: unknown) => {
      calls.push([url, options])
      return Promise.resolve(saved)
    }

    await createServicio(input, fetcher)

    expect(calls).toEqual([['/api/servicios', { method: 'POST', body: input }]])
  })

  it('gives the saved service when the route answers 201', async () => {
    expect(await createServicio(input, () => Promise.resolve(saved))).toEqual(
      saved,
    )
  })

  it('fails as "validation" with the messages of each field when the route answers 400', async () => {
    const fieldErrors = {
      name: ['Escribe el nombre del servicio.'],
    }
    const error = await failureOf(
      createServicio(input, failingWith(400, fieldErrors)),
    )
    expect(error.kind).toBe('validation')
    expect(error.fieldErrors).toEqual(fieldErrors)
  })

  it('fails as "unknown" when a 400 answer does not have the { campo: [mensajes] } shape', async () => {
    const error = await failureOf(
      createServicio(input, failingWith(400, 'nope')),
    )
    expect(error.kind).toBe('unknown')
    expect(error.message).toBe(
      'No pudimos guardar el servicio. Inténtalo de nuevo.',
    )
  })

  it('fails as "unknown" when a 201 answer is not a saved service', async () => {
    const error = await failureOf(
      createServicio(input, () => Promise.resolve({ id: 1 })),
    )
    expect(error.kind).toBe('unknown')
  })

  it('fails as "unknown" when the request fails', async () => {
    const error = await failureOf(
      createServicio(input, failingWith(500, undefined)),
    )
    expect(error.kind).toBe('unknown')
  })
})

describe('updateServicio', () => {
  it('puts the data to /api/servicios/:id', async () => {
    const calls: unknown[][] = []
    const fetcher = (url: string, options: unknown) => {
      calls.push([url, options])
      return Promise.resolve(saved)
    }

    await updateServicio(saved.id, input, fetcher)

    expect(calls).toEqual([
      [`/api/servicios/${saved.id}`, { method: 'PUT', body: input }],
    ])
  })

  // Review R3-003: the id cannot change the route, whatever characters it has.
  it('encodes the id in the URL', async () => {
    const calls: unknown[][] = []
    const fetcher = (url: string, options: unknown) => {
      calls.push([url, options])
      return Promise.resolve(saved)
    }

    await updateServicio('a/b?c', input, fetcher)

    expect(calls[0]?.[0]).toBe('/api/servicios/a%2Fb%3Fc')
  })

  it('gives the saved service when the route answers 200', async () => {
    expect(
      await updateServicio(saved.id, input, () => Promise.resolve(saved)),
    ).toEqual(saved)
  })

  it('fails as "validation" when the route answers 400', async () => {
    const fieldErrors = { unitPrice: ['Usa como máximo 2 decimales.'] }
    const error = await failureOf(
      updateServicio(saved.id, input, failingWith(400, fieldErrors)),
    )
    expect(error.kind).toBe('validation')
    expect(error.fieldErrors).toEqual(fieldErrors)
  })

  it('fails as "not-found" with the message of the route when it answers 404', async () => {
    const error = await failureOf(
      updateServicio(
        saved.id,
        input,
        failingWith(404, { message: 'No existe ese servicio.' }),
      ),
    )
    expect(error.kind).toBe('not-found')
    expect(error.message).toBe('No existe ese servicio.')
  })

  it('fails as "unknown" when the request fails', async () => {
    const error = await failureOf(
      updateServicio(saved.id, input, failingWith(500, undefined)),
    )
    expect(error.kind).toBe('unknown')
  })
})
