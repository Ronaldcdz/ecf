/**
 * The state of the clients list: loading, success, error and empty (S3), and how a save
 * changes the list (ADR 0117). The browser pieces are passed in, so these tests use fakes.
 */
import { describe, expect, it } from 'vitest'
import { ref } from 'vue'
import type { Cliente } from '@ecf/shared'
import { createClientes } from './create-clientes'
import type { ClientesApi, ClientesState } from './create-clientes'
import { ClientesError } from './clientes-request'

const make = (n: number, businessName: string): Cliente => ({
  id: `00000000-0000-4000-8000-${String(n).padStart(12, '0')}`,
  documentType: 'rnc',
  documentNumber: `10112345${n}`,
  businessName,
  email: null,
  address: null,
  province: null,
  municipality: null,
})

const input = {
  documentType: 'rnc',
  documentNumber: '101123459',
  businessName: 'Nuevo SRL',
} as const

function setup(api: Partial<ClientesApi> = {}) {
  const state: ClientesState = {
    clientes: ref<Cliente[]>([]),
    status: ref('idle'),
    errorMessage: ref<string | null>(null),
  }
  const fullApi: ClientesApi = {
    list: () => Promise.resolve([]),
    create: () => Promise.reject(new Error('not expected')),
    update: () => Promise.reject(new Error('not expected')),
    ...api,
  }
  return { state, clientes: createClientes({ api: fullApi, state }) }
}

describe('load', () => {
  it('starts idle with an empty list', () => {
    const { state } = setup()
    expect(state.status.value).toBe('idle')
    expect(state.clientes.value).toEqual([])
  })

  it('is "loading" while it waits, then "success" with the clients', async () => {
    let finish: (list: Cliente[]) => void = () => {}
    const { state, clientes } = setup({
      list: () => new Promise((resolve) => (finish = resolve)),
    })

    const loading = clientes.load()
    expect(state.status.value).toBe('loading')

    finish([make(1, 'Alfa')])
    await loading
    expect(state.status.value).toBe('success')
    expect(state.clientes.value).toEqual([make(1, 'Alfa')])
  })

  it('is "success" with an empty list when there are no clients (the page shows its empty state)', async () => {
    const { state, clientes } = setup({ list: () => Promise.resolve([]) })
    await clientes.load()
    expect(state.status.value).toBe('success')
    expect(state.clientes.value).toEqual([])
  })

  it('is "error" with the message when the request fails, and keeps the old list', async () => {
    const { state, clientes } = setup({
      list: () =>
        Promise.reject(
          new ClientesError('unknown', 'No pudimos cargar los clientes.'),
        ),
    })
    state.clientes.value = [make(1, 'Alfa')]

    await clientes.load()

    expect(state.status.value).toBe('error')
    expect(state.errorMessage.value).toBe('No pudimos cargar los clientes.')
    expect(state.clientes.value).toEqual([make(1, 'Alfa')])
  })

  it('clears the old error when a new load starts', async () => {
    let fail = true
    const { state, clientes } = setup({
      list: () =>
        fail
          ? Promise.reject(new ClientesError('unknown', 'Falló'))
          : Promise.resolve([]),
    })
    await clientes.load()
    expect(state.errorMessage.value).toBe('Falló')

    fail = false
    await clientes.load()
    expect(state.status.value).toBe('success')
    expect(state.errorMessage.value).toBeNull()
  })

  it('gives the list in A to Z order, whatever order the API used', async () => {
    const { state, clientes } = setup({
      list: () => Promise.resolve([make(2, 'Beta'), make(1, 'Alfa')]),
    })
    await clientes.load()
    expect(state.clientes.value.map((c) => c.businessName)).toEqual([
      'Alfa',
      'Beta',
    ])
  })
})

describe('create', () => {
  it('puts the saved client in the list with no second call to the API', async () => {
    let listCalls = 0
    const saved = make(9, 'Nuevo SRL')
    const { state, clientes } = setup({
      list: () => {
        listCalls++
        return Promise.resolve([make(1, 'Alfa')])
      },
      create: () => Promise.resolve(saved),
    })
    await clientes.load()

    const result = await clientes.create(input)

    expect(result).toEqual(saved)
    expect(listCalls).toBe(1)
    expect(state.clientes.value.map((c) => c.businessName)).toEqual([
      'Alfa',
      'Nuevo SRL',
    ])
  })

  it('lets the error reach the form and leaves the list as it was', async () => {
    const error = new ClientesError('validation', 'Revisa', {
      documentNumber: ['Ya existe un cliente con este RNC.'],
    })
    const { state, clientes } = setup({ create: () => Promise.reject(error) })
    state.clientes.value = [make(1, 'Alfa')]

    await expect(clientes.create(input)).rejects.toBe(error)
    expect(state.clientes.value).toEqual([make(1, 'Alfa')])
  })

  it('does not turn the list into an error state when a save fails', async () => {
    const { state, clientes } = setup({
      create: () => Promise.reject(new ClientesError('unknown', 'Falló')),
    })
    state.status.value = 'success'

    await clientes.create(input).catch(() => undefined)

    expect(state.status.value).toBe('success')
    expect(state.errorMessage.value).toBeNull()
  })
})

describe('update', () => {
  it('replaces the client in the list and keeps the A to Z order', async () => {
    const edited = make(1, 'Zeta')
    let sentId = ''
    const { state, clientes } = setup({
      list: () => Promise.resolve([make(1, 'Alfa'), make(2, 'Beta')]),
      update: (id) => {
        sentId = id
        return Promise.resolve(edited)
      },
    })
    await clientes.load()

    await clientes.update(edited.id, input)

    expect(sentId).toBe(edited.id)
    expect(state.clientes.value.map((c) => c.businessName)).toEqual([
      'Beta',
      'Zeta',
    ])
  })

  it('lets the error reach the form and leaves the list as it was', async () => {
    const error = new ClientesError('not-found', 'No existe ese cliente.')
    const { state, clientes } = setup({ update: () => Promise.reject(error) })
    state.clientes.value = [make(1, 'Alfa')]

    await expect(clientes.update(make(1, '').id, input)).rejects.toBe(error)
    expect(state.clientes.value).toEqual([make(1, 'Alfa')])
  })
})
