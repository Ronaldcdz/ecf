// The automatic query of the estado while an e-CF is "en proceso" (S7, S8). The browser pieces are
// passed in, so tests use small fakes. Same shape as `create-facturas`.
import type { InvoiceStatusAnswer } from '@ecf/shared'
import type { Ref } from 'vue'
import { FacturasError } from './facturas-request'

/** Growing waits before each try, 30 s in all, so the server is not flooded (ADR 0184). */
export const STATUS_WAITS_MS = [2000, 4000, 8000, 16000] as const

// idle (nothing to ask), polling (asking) and stopped (the tries ran out: "Consultar de nuevo").
export type PollingPhase = 'idle' | 'polling' | 'stopped'

export interface StatusPollingDependencies {
  api: { getStatus: (id: string) => Promise<InvoiceStatusAnswer> }
  phase: Ref<PollingPhase>
  onAnswer: (id: string, answer: InvoiceStatusAnswer) => void
  /** Only the last try reports its failure; the others are ignored (ADR 0191). */
  onLastTryFailed: () => void
  reportError?: (error: unknown) => void
}

export function createStatusPolling({
  api,
  phase,
  onAnswer,
  onLastTryFailed,
  reportError = (error) => console.error(error),
}: StatusPollingDependencies) {
  // Each sequence gets a number; only the latest may go on, so stopping also drops an answer on the way.
  let latest = 0
  let timer: ReturnType<typeof setTimeout> | undefined

  function cancel(): number {
    clearTimeout(timer)
    return ++latest
  }

  const sleep = (ms: number) =>
    new Promise<void>((resolve) => {
      timer = setTimeout(resolve, ms)
    })

  async function run(id: string, waits: readonly number[]): Promise<void> {
    const sequence = cancel()
    phase.value = 'polling'

    for (const [index, wait] of waits.entries()) {
      if (wait > 0) await sleep(wait)
      if (sequence !== latest) return
      try {
        const answer = await api.getStatus(id)
        if (sequence !== latest) return
        onAnswer(id, answer)
        if (answer.status !== 'en-proceso') {
          phase.value = 'idle'
          return
        }
      } catch (error) {
        if (!(error instanceof FacturasError)) reportError(error)
        if (sequence !== latest) return
        if (index === waits.length - 1) onLastTryFailed()
      }
    }

    phase.value = 'stopped'
  }

  return {
    start: (id: string) => run(id, STATUS_WAITS_MS),
    /** "Consultar de nuevo": one query, at once (ADR 0195). */
    retry: (id: string) => run(id, [0]),
    stop(): void {
      cancel()
      phase.value = 'idle'
    },
  }
}
