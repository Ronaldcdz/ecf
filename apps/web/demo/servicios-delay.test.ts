/**
 * The simulated server delay of the mock /api/servicios routes (S13, ADR 0131: the same
 * 600 ms as the clientes and login routes).
 */
import { afterEach, describe, expect, it, vi } from 'vitest'
import { SERVICIOS_DELAY_MS, simulateServiciosDelay } from './servicios-delay'

afterEach(() => vi.useRealTimers())

describe('simulateServiciosDelay', () => {
  it('is 600 ms, like the clientes routes', () => {
    expect(SERVICIOS_DELAY_MS).toBe(600)
  })

  it('waits the whole delay before it resolves', async () => {
    vi.useFakeTimers()
    let done = false
    void simulateServiciosDelay().then(() => (done = true))

    await vi.advanceTimersByTimeAsync(SERVICIOS_DELAY_MS - 1)
    expect(done).toBe(false)

    await vi.advanceTimersByTimeAsync(1)
    expect(done).toBe(true)
  })
})
