/**
 * The simulated server delay of the mock /api/clientes routes (ADR 0078 for the login;
 * the same 600 ms for the three clientes routes).
 */
import { afterEach, describe, expect, it, vi } from 'vitest'
import { CLIENTES_DELAY_MS, simulateClientesDelay } from './clientes-delay'

afterEach(() => vi.useRealTimers())

describe('simulateClientesDelay', () => {
  it('is 600 ms, like the login route', () => {
    expect(CLIENTES_DELAY_MS).toBe(600)
  })

  it('waits the whole delay before it resolves', async () => {
    vi.useFakeTimers()
    let done = false
    void simulateClientesDelay().then(() => (done = true))

    await vi.advanceTimersByTimeAsync(CLIENTES_DELAY_MS - 1)
    expect(done).toBe(false)

    await vi.advanceTimersByTimeAsync(1)
    expect(done).toBe(true)
  })
})
