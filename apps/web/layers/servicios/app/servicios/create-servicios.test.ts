/**
 * The state of the services list: loading, success, error and empty (S14), and how a save
 * changes the list with no second call, as in clientes (ADR 0117). The browser pieces are passed in, so these tests use fakes.
 */
import { describe, expect, it } from 'vitest'
import { ref } from 'vue'
import type { Servicio } from '@ecf/shared'
import { createServicios } from './create-servicios'
import type { ServiciosApi, ServiciosState } from './create-servicios'
import { LOAD_FAILED_MESSAGE, ServiciosError } from './servicios-request'

const make = (n: number, name: string): Servicio => ({
  id: `00000000-0000-4000-9000-${String(n).padStart(12, '0')}`,
  name,
  itemType: 'servicio',
  unitPrice: 1000,
  itbisRate: 1,
  description: null,
  unitOfMeasure: null,
})

const input = {
  name: 'Nuevo servicio',
  itemType: 'servicio',
  unitPrice: 1000,
  itbisRate: 1,
} as const

function setup(api: Partial<ServiciosApi> = {}) {
  const state: ServiciosState = {
    servicios: ref<Servicio[]>([]),
    status: ref('idle'),
    errorMessage: ref<string | null>(null),
  }
  const fullApi: ServiciosApi = {
    list: () => Promise.resolve([]),
    create: () => Promise.reject(new Error('not expected')),
    update: () => Promise.reject(new Error('not expected')),
    ...api,
  }
  return { state, servicios: createServicios({ api: fullApi, state }) }
}

describe('load', () => {
  it('starts idle with an empty list', () => {
    const { state } = setup()
    expect(state.status.value).toBe('idle')
    expect(state.servicios.value).toEqual([])
  })

  it('is "loading" while it waits, then "success" with the services', async () => {
    let finish: (list: Servicio[]) => void = () => {}
    const { state, servicios } = setup({
      list: () => new Promise((resolve) => (finish = resolve)),
    })

    const loading = servicios.load()
    expect(state.status.value).toBe('loading')

    finish([make(1, 'Alfa')])
    await loading
    expect(state.status.value).toBe('success')
    expect(state.servicios.value).toEqual([make(1, 'Alfa')])
  })

  it('is "success" with an empty list when there are no services (the page shows its empty state)', async () => {
    const { state, servicios } = setup({ list: () => Promise.resolve([]) })
    await servicios.load()
    expect(state.status.value).toBe('success')
    expect(state.servicios.value).toEqual([])
  })

  it('is "error" with the message when the request fails, and keeps the old list', async () => {
    const { state, servicios } = setup({
      list: () =>
        Promise.reject(
          new ServiciosError('unknown', 'No pudimos cargar los servicios.'),
        ),
    })
    state.servicios.value = [make(1, 'Alfa')]

    await servicios.load()

    expect(state.status.value).toBe('error')
    expect(state.errorMessage.value).toBe('No pudimos cargar los servicios.')
    expect(state.servicios.value).toEqual([make(1, 'Alfa')])
  })

  it('clears the old error when a new load starts', async () => {
    let fail = true
    const { state, servicios } = setup({
      list: () =>
        fail
          ? Promise.reject(new ServiciosError('unknown', 'Falló'))
          : Promise.resolve([]),
    })
    await servicios.load()
    expect(state.errorMessage.value).toBe('Falló')

    fail = false
    await servicios.load()
    expect(state.status.value).toBe('success')
    expect(state.errorMessage.value).toBeNull()
  })

  it('gives the list in A to Z order, whatever order the API used', async () => {
    const { state, servicios } = setup({
      list: () => Promise.resolve([make(2, 'Beta'), make(1, 'Alfa')]),
    })
    await servicios.load()
    expect(state.servicios.value.map((s) => s.name)).toEqual(['Alfa', 'Beta'])
  })
})

// Review R2-001 and R3-002: only a ServiciosError carries a text written for the user.
describe('load: the message of an unexpected failure', () => {
  it.each([
    ['a programming error', new TypeError('Cannot read properties of undefined')],
    ['a value that is not an Error', 'boom'],
  ])('shows the Spanish load message for %s, never its own text', async (_label, failure) => {
    const { state, servicios } = setup({ list: () => Promise.reject(failure) })

    await servicios.load()

    expect(state.status.value).toBe('error')
    expect(state.errorMessage.value).toBe(LOAD_FAILED_MESSAGE)
    expect(LOAD_FAILED_MESSAGE).toBe(
      'No pudimos cargar los servicios. Inténtalo de nuevo.',
    )
  })
})

// Review R3-001: an older answer never replaces newer data.
describe('load: overlapping calls', () => {
  // A fake list() whose answers the test hands out one by one, in any order.
  function deferredLists() {
    const pending: Array<{
      resolve: (list: Servicio[]) => void
      reject: (error: unknown) => void
    }> = []
    const list = () =>
      new Promise<Servicio[]>((resolve, reject) =>
        pending.push({ resolve, reject }),
      )
    return { list, pending }
  }

  it('keeps the newer list when an older load answers last', async () => {
    const { list, pending } = deferredLists()
    const { state, servicios } = setup({ list })

    const older = servicios.load()
    const newer = servicios.load()
    pending[1]?.resolve([make(2, 'Nuevo')])
    await newer
    pending[0]?.resolve([make(1, 'Viejo')])
    await older

    expect(state.status.value).toBe('success')
    expect(state.servicios.value.map((s) => s.name)).toEqual(['Nuevo'])
  })

  it('ignores the failure of an older load once a newer one succeeded', async () => {
    const { list, pending } = deferredLists()
    const { state, servicios } = setup({ list })

    const older = servicios.load()
    const newer = servicios.load()
    pending[1]?.resolve([make(2, 'Nuevo')])
    await newer
    pending[0]?.reject(new ServiciosError('unknown', 'Falló'))
    await older

    expect(state.status.value).toBe('success')
    expect(state.errorMessage.value).toBeNull()
  })

  it('keeps a service saved while the load was waiting, even if the load answer misses it', async () => {
    const { list, pending } = deferredLists()
    const saved = make(3, 'Guardado')
    const { state, servicios } = setup({
      list,
      create: () => Promise.resolve(saved),
    })

    const loading = servicios.load()
    await servicios.create(input)
    pending[0]?.resolve([make(1, 'Alfa')])
    await loading

    expect(state.servicios.value.map((s) => s.name)).toEqual([
      'Alfa',
      'Guardado',
    ])
  })

  it('shows the edited version of a service updated while the load was waiting', async () => {
    const { list, pending } = deferredLists()
    const edited = { ...make(1, 'Alfa editado'), unitPrice: 5000 }
    const { state, servicios } = setup({
      list,
      update: () => Promise.resolve(edited),
    })

    const loading = servicios.load()
    await servicios.update(edited.id, input)
    pending[0]?.resolve([make(1, 'Alfa')])
    await loading

    expect(state.servicios.value).toEqual([edited])
  })
})

describe('create', () => {
  it('puts the saved service in the list with no second call to the API', async () => {
    let listCalls = 0
    const saved = make(9, 'Nuevo servicio')
    const { state, servicios } = setup({
      list: () => {
        listCalls++
        return Promise.resolve([make(1, 'Alfa')])
      },
      create: () => Promise.resolve(saved),
    })
    await servicios.load()

    const result = await servicios.create(input)

    expect(result).toEqual(saved)
    expect(listCalls).toBe(1)
    expect(state.servicios.value.map((s) => s.name)).toEqual([
      'Alfa',
      'Nuevo servicio',
    ])
  })

  it('lets the error reach the form and leaves the list as it was', async () => {
    const error = new ServiciosError('validation', 'Revisa', {
      name: ['Escribe el nombre del servicio.'],
    })
    const { state, servicios } = setup({ create: () => Promise.reject(error) })
    state.servicios.value = [make(1, 'Alfa')]

    await expect(servicios.create(input)).rejects.toBe(error)
    expect(state.servicios.value).toEqual([make(1, 'Alfa')])
  })

  it('does not turn the list into an error state when a save fails', async () => {
    const { state, servicios } = setup({
      create: () => Promise.reject(new ServiciosError('unknown', 'Falló')),
    })
    state.status.value = 'success'

    await servicios.create(input).catch(() => undefined)

    expect(state.status.value).toBe('success')
    expect(state.errorMessage.value).toBeNull()
  })
})

describe('update', () => {
  it('replaces the service in the list and keeps the A to Z order', async () => {
    const edited = make(1, 'Zeta')
    let sentId = ''
    const { state, servicios } = setup({
      list: () => Promise.resolve([make(1, 'Alfa'), make(2, 'Beta')]),
      update: (id) => {
        sentId = id
        return Promise.resolve(edited)
      },
    })
    await servicios.load()

    await servicios.update(edited.id, input)

    expect(sentId).toBe(edited.id)
    expect(state.servicios.value.map((s) => s.name)).toEqual(['Beta', 'Zeta'])
  })

  it('lets the error reach the form and leaves the list as it was', async () => {
    const error = new ServiciosError('not-found', 'No existe ese servicio.')
    const { state, servicios } = setup({ update: () => Promise.reject(error) })
    state.servicios.value = [make(1, 'Alfa')]

    await expect(servicios.update(make(1, '').id, input)).rejects.toBe(error)
    expect(state.servicios.value).toEqual([make(1, 'Alfa')])
  })
})
