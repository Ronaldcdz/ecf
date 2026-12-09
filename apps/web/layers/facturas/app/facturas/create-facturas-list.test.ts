/**
 * The state of the invoice list (listado S4, S13; ADR 0158). The browser pieces are passed in,
 * so these tests use fakes.
 */
import { describe, expect, it, vi } from 'vitest'
import { ref } from 'vue'
import type { InvoiceList } from '@ecf/shared'
import { createFacturasList } from './create-facturas-list'
import type { FacturasListState } from './create-facturas-list'
import { FacturasError } from './facturas-request'
import { NO_FILTERS } from './invoice-list-query'

function newState(): FacturasListState {
  return {
    list: ref<InvoiceList | null>(null),
    status: ref('idle'),
    errorMessage: ref<string | null>(null),
    latestLoad: ref(0),
  }
}

const EMPTY: InvoiceList = { items: [], total: 0, totalUnfiltered: 0 }
const SOME: InvoiceList = { items: [], total: 4, totalUnfiltered: 9 }

/** A promise the test resolves by hand, to check the state while a call is waiting. */
function deferred<T>() {
  let resolve!: (value: T) => void
  let reject!: (reason: unknown) => void
  const promise = new Promise<T>((res, rej) => {
    resolve = res
    reject = rej
  })
  return { promise, resolve, reject }
}

function setup(list: (query: typeof NO_FILTERS) => Promise<InvoiceList>) {
  const state = newState()
  const reportError = vi.fn()
  const api = { list: vi.fn(list) }
  const facturas = createFacturasList({ api, state, reportError })
  return { state, api, reportError, facturas }
}

describe('load', () => {
  it('asks the API for the query and keeps the answer', async () => {
    const { state, api, facturas } = setup(() => Promise.resolve(SOME))
    await facturas.load(NO_FILTERS)
    expect(api.list).toHaveBeenCalledWith(NO_FILTERS)
    expect(state.list.value).toEqual(SOME)
    expect(state.status.value).toBe('success')
  })

  it('is "loading" while it waits, so the page shows its skeletons (S13)', async () => {
    const answer = deferred<InvoiceList>()
    const { state, facturas } = setup(() => answer.promise)
    const loading = facturas.load(NO_FILTERS)
    expect(state.status.value).toBe('loading')
    answer.resolve(EMPTY)
    await loading
    expect(state.status.value).toBe('success')
  })

  it('a failure gives "error" with the message of the client, for the "Reintentar" alert (S13)', async () => {
    const { state, reportError, facturas } = setup(() =>
      Promise.reject(
        new FacturasError('unknown', 'No pudimos cargar las facturas.'),
      ),
    )
    await facturas.load(NO_FILTERS)
    expect(state.status.value).toBe('error')
    expect(state.errorMessage.value).toBe('No pudimos cargar las facturas.')
    expect(reportError).not.toHaveBeenCalled()
  })

  it('an unexpected failure is reported and shows the generic message', async () => {
    const bug = new TypeError('bug')
    const { state, reportError, facturas } = setup(() => Promise.reject(bug))
    await facturas.load(NO_FILTERS)
    expect(reportError).toHaveBeenCalledWith(bug)
    expect(state.errorMessage.value).toBe(
      'No pudimos cargar las facturas. Inténtalo de nuevo.',
    )
  })

  it('a new load clears the previous error', async () => {
    let fail = true
    const { state, facturas } = setup(() =>
      fail
        ? Promise.reject(new FacturasError('unknown', 'x'))
        : Promise.resolve(SOME),
    )
    await facturas.load(NO_FILTERS)
    fail = false
    await facturas.load(NO_FILTERS)
    expect(state.status.value).toBe('success')
    expect(state.errorMessage.value).toBeNull()
  })

  // Each filter change makes a request; an older answer that arrives last must not replace the
  // newer one (ADR 0158).
  it('an older answer that arrives last does not replace the newer one', async () => {
    const older = deferred<InvoiceList>()
    const newer = deferred<InvoiceList>()
    const answers = [older.promise, newer.promise]
    const { state, facturas } = setup(() => answers.shift()!)
    const first = facturas.load(NO_FILTERS)
    const second = facturas.load({ ...NO_FILTERS, type: [32] })
    newer.resolve(SOME)
    await second
    older.resolve(EMPTY)
    await first
    expect(state.list.value).toEqual(SOME)
    expect(state.status.value).toBe('success')
  })

  it('an older failure that arrives last does not hide the newer answer', async () => {
    const older = deferred<InvoiceList>()
    const answers = [older.promise, Promise.resolve(SOME)]
    const { state, facturas } = setup(() => answers.shift()!)
    const first = facturas.load(NO_FILTERS)
    await facturas.load(NO_FILTERS)
    older.reject(new FacturasError('unknown', 'x'))
    await first
    expect(state.status.value).toBe('success')
    expect(state.errorMessage.value).toBeNull()
  })
})
