import { onScopeDispose, ref, watch } from 'vue'
import { createStatusPolling } from '../facturas/create-status-polling'
import type { PollingPhase } from '../facturas/create-status-polling'
import {
  getInvoiceStatus,
  STATUS_FAILED_MESSAGE,
} from '../facturas/facturas-request'
import { useFacturas } from './useFacturas'

/**
 * Keeps the invoice on screen up to date while it is "en proceso" (S7, S8). It starts each time such an
 * invoice is shown and stops when the page is left. Components never call `$fetch`: they use this.
 */
export function useInvoiceStatusPolling() {
  const { factura } = useFacturas()
  const toast = useToast()
  const phase = ref<PollingPhase>('idle')

  const polling = createStatusPolling({
    api: { getStatus: (id) => getInvoiceStatus(id) },
    phase,
    onAnswer(id, answer) {
      // "Still en proceso" changes nothing on screen, and writing it would look like a new load.
      if (answer.status === 'en-proceso' || factura.value?.id !== id) return
      factura.value = { ...factura.value, ...answer }
    },
    onLastTryFailed() {
      toast.add({
        title: STATUS_FAILED_MESSAGE,
        description: 'Inténtalo de nuevo en un momento.',
        color: 'error',
        icon: 'i-lucide-circle-alert',
        duration: 5000,
      })
    },
  })

  // Each time an "en proceso" invoice is put on screen, a new sequence starts, even with the same id.
  // Only in the browser: the server never disposes the page's scope, so its timers would stay running.
  if (typeof window !== 'undefined')
    watch(
      () => factura.value,
      (invoice) => {
        if (invoice?.status === 'en-proceso') void polling.start(invoice.id)
        else polling.stop()
      },
      { immediate: true },
    )
  onScopeDispose(polling.stop)

  return {
    phase,
    retry(): void {
      if (factura.value) void polling.retry(factura.value.id)
    },
  }
}
