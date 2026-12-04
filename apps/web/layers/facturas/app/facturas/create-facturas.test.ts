/**
 * The state of the emitted-invoice page and the "Emitir" action (S5). The browser pieces are passed in,
 * so these tests use fakes.
 */
import { describe, expect, it, vi } from 'vitest'
import { ref } from 'vue'
import type { Invoice } from '@ecf/shared'
import { createFacturas } from './create-facturas'
import type { FacturasApi, FacturasState } from './create-facturas'
import { FacturasError } from './facturas-request'
import { emittedInvoice, INPUT } from './fixtures'

function newState(): FacturasState {
  return {
    factura: ref<Invoice | null>(null),
    status: ref('idle'),
    errorMessage: ref<string | null>(null),
    latestLoad: ref(0),
  }
}

function setup(api: Partial<FacturasApi> = {}) {
  const state = newState()
  const reportError = vi.fn()
  const facturas = createFacturas({
    api: {
      emit: () => Promise.reject(new Error('not expected')),
      get: () => Promise.reject(new Error('not expected')),
      ...api,
    },
    state,
    reportError,
  })
  return { state, reportError, facturas }
}

/** A promise the test resolves by hand, to check the state while a call is waiting. */
function deferred<T>() {
  let resolve!: (value: T) => void
  const promise = new Promise<T>((r) => (resolve = r))
  return { promise, resolve }
}

describe('emit', () => {
  it('keeps the emitted invoice, so the emitted page shows it with no second call (S5)', async () => {
    const get = vi.fn()
    const { state, facturas } = setup({
      emit: () => Promise.resolve(emittedInvoice()),
      get,
    })

    await expect(facturas.emit(INPUT)).resolves.toEqual(emittedInvoice())
    expect(state.factura.value).toEqual(emittedInvoice())
    expect(state.status.value).toBe('success')

    await facturas.load(emittedInvoice().id)
    expect(get).not.toHaveBeenCalled()
  })

  it('throws a failed emission to the form and leaves the state as it was', async () => {
    const failure = new FacturasError(
      'validation',
      'Revisa los datos de la factura.',
      { clienteId: ['Elige el cliente.'] },
    )
    const { state, facturas } = setup({ emit: () => Promise.reject(failure) })

    await expect(facturas.emit(INPUT)).rejects.toBe(failure)
    expect(state.factura.value).toBeNull()
    expect(state.status.value).toBe('idle')
  })
})

describe('load', () => {
  it('shows loading, then the invoice', async () => {
    const answer = deferred<Invoice>()
    const { state, facturas } = setup({ get: () => answer.promise })

    const done = facturas.load('id-1')
    expect(state.status.value).toBe('loading')
    answer.resolve(emittedInvoice())
    await done
    expect(state.status.value).toBe('success')
    expect(state.factura.value).toEqual(emittedInvoice())
  })

  it('does not show a different invoice while the asked one loads', async () => {
    const { state, facturas } = setup({ get: () => new Promise(() => {}) })
    state.factura.value = emittedInvoice({ id: 'other' })
    state.status.value = 'success'

    void facturas.load('id-1')
    expect(state.factura.value).toBeNull()
  })

  it('shows the not-found state with the message of the route', async () => {
    const { state, facturas } = setup({
      get: () =>
        Promise.reject(
          new FacturasError('not-found', 'No existe esa factura.'),
        ),
    })
    await facturas.load('id-1')
    expect(state.status.value).toBe('not-found')
    expect(state.errorMessage.value).toBe('No existe esa factura.')
  })

  it('shows the error state with the message of a FacturasError', async () => {
    const { state, reportError, facturas } = setup({
      get: () =>
        Promise.reject(
          new FacturasError(
            'unknown',
            'No pudimos cargar la factura. Inténtalo de nuevo.',
          ),
        ),
    })
    await facturas.load('id-1')
    expect(state.status.value).toBe('error')
    expect(state.errorMessage.value).toBe(
      'No pudimos cargar la factura. Inténtalo de nuevo.',
    )
    expect(reportError).not.toHaveBeenCalled()
  })

  it('reports an unexpected failure and shows the generic message', async () => {
    const bug = new TypeError('bug')
    const { state, reportError, facturas } = setup({
      get: () => Promise.reject(bug),
    })
    await facturas.load('id-1')
    expect(reportError).toHaveBeenCalledWith(bug)
    expect(state.errorMessage.value).toBe(
      'No pudimos cargar la factura. Inténtalo de nuevo.',
    )
  })

  it('lets only the latest load write the state, when an older answer arrives last', async () => {
    const first = deferred<Invoice>()
    const second = deferred<Invoice>()
    const answers = [first.promise, second.promise]
    const { state, facturas } = setup({ get: () => answers.shift()! })

    const a = facturas.load('id-a')
    const b = facturas.load('id-b')
    second.resolve(emittedInvoice({ id: 'id-b' }))
    await b
    first.resolve(emittedInvoice({ id: 'id-a' }))
    await a
    expect(state.factura.value?.id).toBe('id-b')
  })
})
