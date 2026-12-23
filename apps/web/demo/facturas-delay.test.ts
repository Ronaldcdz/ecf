/** The simulated server delay of the mock /api/facturas routes (S14: the same 600 ms as clientes and servicios). */
import { afterEach, describe, expect, it, vi } from 'vitest'
import { FACTURAS_DELAY_MS, simulateFacturasDelay } from './facturas-delay'

afterEach(() => vi.useRealTimers())

describe('simulateFacturasDelay', () => {
  it('is 600 ms, like the clientes and servicios routes', () => {
    expect(FACTURAS_DELAY_MS).toBe(600)
  })

  it('waits the whole delay before it resolves', async () => {
    vi.useFakeTimers()
    let done = false
    void simulateFacturasDelay().then(() => (done = true))

    await vi.advanceTimersByTimeAsync(FACTURAS_DELAY_MS - 1)
    expect(done).toBe(false)

    await vi.advanceTimersByTimeAsync(1)
    expect(done).toBe(true)
  })
})
