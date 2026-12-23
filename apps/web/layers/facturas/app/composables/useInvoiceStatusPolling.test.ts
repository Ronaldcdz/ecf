/**
 * useInvoiceStatusPolling wires the real pieces (S7, S8): the shared invoice of `useFacturas`, the status
 * client and the toast. `useState` and `useToast` are Nuxt globals the test replaces; the demo fetcher,
 * which the status client calls, is a mocked module.
 */
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { effectScope, nextTick, ref } from 'vue'
import type { Ref } from 'vue'
import { emittedInvoice } from '../facturas/fixtures'
import { useFacturas } from './useFacturas'
import { useInvoiceStatusPolling } from './useInvoiceStatusPolling'

const addToast = vi.fn()
const fetch = vi.hoisted(() => vi.fn())
vi.mock('../../../../demo/demo-fetcher', () => ({ demoFetcher: fetch }))

beforeEach(() => {
  vi.useFakeTimers()
  const store = new Map<string, Ref<unknown>>()
  vi.stubGlobal('useState', (key: string, init: () => unknown) => {
    if (!store.has(key)) store.set(key, ref(init()))
    return store.get(key)
  })
  vi.stubGlobal('useToast', () => ({ add: addToast }))
  // Plain Vitest has no `window`: with it, the composable behaves as in the browser.
  vi.stubGlobal('window', {})
})

afterEach(() => {
  vi.useRealTimers()
  vi.unstubAllGlobals()
  vi.clearAllMocks()
})

/** Runs the composable as a page does; `leave` is what unmounting the page does. */
function onScreen() {
  const scope = effectScope()
  const polling = scope.run(() => useInvoiceStatusPolling())!
  return { ...polling, leave: () => scope.stop() }
}

const accepted = { status: 'aceptado', messages: [], sequenceUsed: true }

describe('useInvoiceStatusPolling', () => {
  it('follows the invoice on screen while it is "en proceso" and updates it', async () => {
    fetch.mockResolvedValue(accepted)
    const { factura } = useFacturas()
    const { phase } = onScreen()
    expect(phase.value).toBe('idle')

    factura.value = emittedInvoice()
    await nextTick()
    await vi.advanceTimersByTimeAsync(2000)

    expect(factura.value).toEqual(emittedInvoice({ status: 'aceptado' }))
    expect(phase.value).toBe('idle')
  })

  it('does not ask about an invoice that already has its answer', async () => {
    const { factura } = useFacturas()
    factura.value = emittedInvoice({ status: 'aceptado' })

    onScreen()
    await vi.advanceTimersByTimeAsync(30_000)

    expect(fetch).not.toHaveBeenCalled()
  })

  it('stops when the screen is left', async () => {
    useFacturas().factura.value = emittedInvoice()
    const { leave } = onScreen()

    leave()
    await vi.advanceTimersByTimeAsync(30_000)

    expect(fetch).not.toHaveBeenCalled()
  })

  it('shows a toast that closes by itself when the last try fails', async () => {
    fetch.mockRejectedValue(new Error('network'))
    useFacturas().factura.value = emittedInvoice()
    onScreen()

    await vi.advanceTimersByTimeAsync(30_000)

    expect(addToast).toHaveBeenCalledTimes(1)
    expect(addToast).toHaveBeenCalledWith({
      title: 'No pudimos consultar el estado.',
      description: 'Inténtalo de nuevo en un momento.',
      color: 'error',
      icon: 'i-lucide-circle-alert',
      duration: 5000,
    })
  })

  it('"Consultar de nuevo" asks once for the invoice on screen', async () => {
    fetch.mockResolvedValue({ ...accepted, status: 'en-proceso' })
    useFacturas().factura.value = emittedInvoice()
    const { retry, phase } = onScreen()
    await vi.advanceTimersByTimeAsync(30_000)
    fetch.mockClear()

    retry()
    await vi.advanceTimersByTimeAsync(30_000)

    expect(fetch).toHaveBeenCalledTimes(1)
    expect(phase.value).toBe('stopped')
  })

  it('drops a late answer for the invoice shown before (S7)', async () => {
    let answerFirst!: (value: unknown) => void
    fetch.mockImplementationOnce(
      () => new Promise((resolve) => (answerFirst = resolve)),
    )
    const { factura } = useFacturas()
    factura.value = emittedInvoice({ id: 'a' })
    onScreen()
    await vi.advanceTimersByTimeAsync(2000)

    factura.value = emittedInvoice({ id: 'b' })
    await nextTick()
    answerFirst(accepted)
    await vi.advanceTimersByTimeAsync(0)

    expect(factura.value).toEqual(emittedInvoice({ id: 'b' }))
  })

  it('shows no toast for a query that fails after the screen is left (S8)', async () => {
    let fail!: (error: unknown) => void
    fetch.mockResolvedValue({ ...accepted, status: 'en-proceso' })
    useFacturas().factura.value = emittedInvoice()
    const { leave } = onScreen()
    await vi.advanceTimersByTimeAsync(14_000)
    fetch.mockImplementationOnce(
      () => new Promise((_resolve, reject) => (fail = reject)),
    )
    await vi.advanceTimersByTimeAsync(16_000)

    leave()
    fail(new Error('network'))
    await vi.advanceTimersByTimeAsync(0)

    expect(addToast).not.toHaveBeenCalled()
  })

  it('asks nothing while the server renders the page, where there is no window', async () => {
    vi.stubGlobal('window', undefined)
    useFacturas().factura.value = emittedInvoice()

    onScreen()
    await vi.advanceTimersByTimeAsync(30_000)

    expect(fetch).not.toHaveBeenCalled()
  })

  it('starts again when the same invoice is shown again, still "en proceso" (S7)', async () => {
    fetch.mockResolvedValue({ ...accepted, status: 'en-proceso' })
    const { factura } = useFacturas()
    factura.value = emittedInvoice()
    const { phase } = onScreen()
    await vi.advanceTimersByTimeAsync(30_000)
    fetch.mockClear()

    factura.value = emittedInvoice()
    await nextTick()

    expect(phase.value).toBe('polling')
    await vi.advanceTimersByTimeAsync(30_000)
    expect(fetch).toHaveBeenCalledTimes(4)
  })
})
