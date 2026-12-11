// The state of the invoice list (listado S4, S13). The browser pieces (`api`, `state`) are passed in,
// so tests use small fakes. Same shape as `create-facturas`.
import type { InvoiceList, InvoiceListQuery } from '@ecf/shared'
import type { Ref } from 'vue'
import { FacturasError, LIST_FAILED_MESSAGE } from './facturas-request'

// idle (nothing asked yet), loading (skeletons), success (list or one of its empty states) and error.
export type FacturasListStatus = 'idle' | 'loading' | 'success' | 'error'

export interface FacturasListApi {
  list: (query: InvoiceListQuery) => Promise<InvoiceList>
}

export interface FacturasListState {
  list: Ref<InvoiceList | null>
  status: Ref<FacturasListStatus>
  errorMessage: Ref<string | null>
  // Each load gets a number; only the latest may write the state, so an older answer that arrives last
  // never replaces the list of the current filters (ADR 0158).
  latestLoad: Ref<number>
}

export interface FacturasListDependencies {
  api: FacturasListApi
  state: FacturasListState
  // Where an unexpected failure is reported, so a bug is not hidden behind the generic text.
  reportError?: (error: unknown) => void
}

export function createFacturasList({
  api,
  state,
  reportError = (error) => console.error(error),
}: FacturasListDependencies) {
  function report(error: unknown): void {
    try {
      reportError(error)
    } catch {
      // A reporter that breaks must not break the load: the user still gets the message.
    }
  }

  return {
    // The previous list stays while the new one loads; the page shows skeletons from `status`.
    async load(query: InvoiceListQuery): Promise<void> {
      const thisLoad = ++state.latestLoad.value
      state.status.value = 'loading'
      state.errorMessage.value = null
      try {
        const list = await api.list(query)
        if (thisLoad !== state.latestLoad.value) return
        state.list.value = list
        state.status.value = 'success'
      } catch (error) {
        const expected = error instanceof FacturasError
        if (!expected) report(error)
        if (thisLoad !== state.latestLoad.value) return
        state.status.value = 'error'
        state.errorMessage.value = expected
          ? error.message
          : LIST_FAILED_MESSAGE
      }
    },
  }
}
