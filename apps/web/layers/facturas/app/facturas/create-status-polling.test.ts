/**
 * The rules of the automatic estado query (odd/tasks/estado-de-cada-e-cf.md S7, S8; ADRs 0183, 0184,
 * 0191, 0195). Fake timers: the waits are checked to the millisecond without really waiting.
 */
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { ref } from 'vue'
import type { InvoiceStatusAnswer } from '@ecf/shared'
import { createStatusPolling } from './create-status-polling'
import type { PollingPhase } from './create-status-polling'
import { FacturasError } from './facturas-request'

const PENDING: InvoiceStatusAnswer = {
  status: 'en-proceso',
  messages: [],
  sequenceUsed: true,
}
const ACCEPTED: InvoiceStatusAnswer = { ...PENDING, status: 'aceptado' }
const failure = () => new FacturasError('unknown', 'failed')

function setup(getStatus = vi.fn(() => Promise.resolve(PENDING))) {
  const phase = ref<PollingPhase>('idle')
  const onAnswer = vi.fn()
  const onLastTryFailed = vi.fn()
  const reportError = vi.fn()
  const polling = createStatusPolling({
    api: { getStatus },
    phase,
    onAnswer,
    onLastTryFailed,
    reportError,
  })
  return { polling, getStatus, phase, onAnswer, onLastTryFailed, reportError }
}

/** Lets every wait of the sequence pass: 2 + 4 + 8 + 16 s. */
const wholeSequence = () => vi.advanceTimersByTimeAsync(30_000)

beforeEach(() => vi.useFakeTimers())
afterEach(() => vi.useRealTimers())

describe('start: the automatic query', () => {
  it('asks after 2, 4, 8 and 16 seconds, four times in all', async () => {
    const { polling, getStatus } = setup()
    void polling.start('1')

    for (const [wait, calls] of [
      [2000, 1],
      [4000, 2],
      [8000, 3],
      [16000, 4],
    ] as const) {
      await vi.advanceTimersByTimeAsync(wait - 1)
      expect(getStatus).toHaveBeenCalledTimes(calls - 1)
      await vi.advanceTimersByTimeAsync(1)
      expect(getStatus).toHaveBeenCalledTimes(calls)
    }

    await vi.advanceTimersByTimeAsync(60_000)
    expect(getStatus).toHaveBeenCalledTimes(4)
    expect(getStatus).toHaveBeenCalledWith('1')
  })

  it('is "polling" while it asks and "stopped" after the last try', async () => {
    const { polling, phase, onLastTryFailed } = setup()
    void polling.start('1')
    expect(phase.value).toBe('polling')

    await wholeSequence()

    expect(phase.value).toBe('stopped')
    expect(onLastTryFailed).not.toHaveBeenCalled()
  })

  it('ends with the first result that is not "en proceso"', async () => {
    const getStatus = vi
      .fn()
      .mockResolvedValueOnce(PENDING)
      .mockResolvedValue(ACCEPTED)
    const { polling, phase, onAnswer } = setup(getStatus)
    void polling.start('1')

    await wholeSequence()

    expect(getStatus).toHaveBeenCalledTimes(2)
    expect(onAnswer).toHaveBeenLastCalledWith('1', ACCEPTED)
    expect(phase.value).toBe('idle')
  })

  it('ignores a failed try and goes on (S8)', async () => {
    const getStatus = vi
      .fn()
      .mockRejectedValueOnce(failure())
      .mockResolvedValue(ACCEPTED)
    const { polling, onAnswer, onLastTryFailed } = setup(getStatus)
    void polling.start('1')

    await wholeSequence()

    expect(onAnswer).toHaveBeenCalledWith('1', ACCEPTED)
    expect(onLastTryFailed).not.toHaveBeenCalled()
  })

  it('tells when the last try fails (S8)', async () => {
    const getStatus = vi.fn(() => Promise.reject(failure()))
    const { polling, phase, onLastTryFailed, reportError } = setup(getStatus)
    void polling.start('1')

    await wholeSequence()

    expect(getStatus).toHaveBeenCalledTimes(4)
    expect(onLastTryFailed).toHaveBeenCalledTimes(1)
    expect(phase.value).toBe('stopped')
    // Every failed try leaves a trace, even the silent ones.
    expect(reportError).toHaveBeenCalledTimes(4)
  })

  it('reports the error of a failed try, so its cause is not lost', async () => {
    const bug = new TypeError('bug')
    const { polling, reportError } = setup(vi.fn(() => Promise.reject(bug)))
    void polling.start('1')

    await vi.advanceTimersByTimeAsync(2000)

    expect(reportError).toHaveBeenCalledWith(bug)
  })
})

describe('stop: leaving the screen', () => {
  it('asks no more', async () => {
    const { polling, getStatus, phase } = setup()
    void polling.start('1')

    polling.stop()
    await wholeSequence()

    expect(getStatus).not.toHaveBeenCalled()
    expect(phase.value).toBe('idle')
  })

  it('drops an answer that arrives after stopping', async () => {
    let answer!: (value: InvoiceStatusAnswer) => void
    const getStatus = vi.fn(
      () => new Promise<InvoiceStatusAnswer>((resolve) => (answer = resolve)),
    )
    const { polling, onAnswer, phase } = setup(getStatus)
    void polling.start('1')
    await vi.advanceTimersByTimeAsync(2000)

    polling.stop()
    answer(ACCEPTED)
    await wholeSequence()

    expect(onAnswer).not.toHaveBeenCalled()
    expect(phase.value).toBe('idle')
  })

  it('starting another invoice drops the previous one', async () => {
    const { polling, getStatus } = setup()
    void polling.start('1')

    void polling.start('2')
    await wholeSequence()

    expect(getStatus).toHaveBeenCalledTimes(4)
    expect(getStatus).not.toHaveBeenCalledWith('1')
  })
})

describe('retry: "Consultar de nuevo" (ADR 0195)', () => {
  it('asks once, at once, and stops again if it is still "en proceso"', async () => {
    const { polling, getStatus, phase } = setup()

    void polling.retry('1')
    expect(phase.value).toBe('retrying')
    await wholeSequence()

    expect(getStatus).toHaveBeenCalledTimes(1)
    expect(phase.value).toBe('stopped')
  })

  it('tells when that only try fails', async () => {
    const { polling, onLastTryFailed } = setup(
      vi.fn(() => Promise.reject(failure())),
    )

    void polling.retry('1')
    await vi.advanceTimersByTimeAsync(0)

    expect(onLastTryFailed).toHaveBeenCalledTimes(1)
  })

  it('ignores a second click while it is asking', async () => {
    const { polling, getStatus } = setup()

    void polling.retry('1')
    void polling.retry('1')
    await vi.advanceTimersByTimeAsync(0)

    expect(getStatus).toHaveBeenCalledTimes(1)
  })
})
