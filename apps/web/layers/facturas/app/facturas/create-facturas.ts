// The state of the emitted-invoice page and the "Emitir" action (S5). The browser pieces
// (`api`, `state`) are passed in, so tests use small fakes.
import type { Invoice, InvoiceInput } from '@ecf/shared'
import type { Ref } from 'vue'
import { FacturasError, LOAD_FAILED_MESSAGE } from './facturas-request'

// The states of the emitted page: idle (nothing asked yet), loading, success, not-found and error.
export type FacturasStatus =
  'idle' | 'loading' | 'success' | 'not-found' | 'error'

export interface FacturasApi {
  emit: (input: InvoiceInput) => Promise<Invoice>
  get: (id: string) => Promise<Invoice>
}

export interface FacturasState {
  factura: Ref<Invoice | null>
  status: Ref<FacturasStatus>
  errorMessage: Ref<string | null>
  // Each load gets a number; only the latest one may write the state, so an older answer
  // that arrives last never replaces the invoice the user asked for (same idea as servicios, R3-001).
  latestLoad: Ref<number>
}

export interface FacturasDependencies {
  api: FacturasApi
  state: FacturasState
  // Where an unexpected failure is reported, so a bug is not hidden behind the generic text.
  reportError?: (error: unknown) => void
}

export function createFacturas({
  api,
  state,
  reportError = (error) => console.error(error),
}: FacturasDependencies) {
  function report(error: unknown): void {
    try {
      reportError(error)
    } catch {
      // A reporter that breaks must not break the load: the user still gets the message.
    }
  }

  return {
    // A failed emission throws to the form, which shows the messages of each field;
    // the state is not touched. A success is kept, so the emitted page needs no second call (S5).
    async emit(input: InvoiceInput): Promise<Invoice> {
      const invoice = await api.emit(input)
      state.latestLoad.value++
      state.factura.value = invoice
      state.status.value = 'success'
      state.errorMessage.value = null
      return invoice
    },

    async load(id: string): Promise<void> {
      if (state.status.value === 'success' && state.factura.value?.id === id)
        return
      const thisLoad = ++state.latestLoad.value
      state.factura.value = null
      state.status.value = 'loading'
      state.errorMessage.value = null
      try {
        const invoice = await api.get(id)
        if (thisLoad !== state.latestLoad.value) return
        state.factura.value = invoice
        state.status.value = 'success'
      } catch (error) {
        const expected = error instanceof FacturasError
        if (!expected) report(error)
        if (thisLoad !== state.latestLoad.value) return
        state.status.value =
          expected && error.kind === 'not-found' ? 'not-found' : 'error'
        state.errorMessage.value = expected
          ? error.message
          : LOAD_FAILED_MESSAGE
      }
    },
  }
}
