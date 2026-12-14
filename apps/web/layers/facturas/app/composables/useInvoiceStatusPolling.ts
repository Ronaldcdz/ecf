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
      if (factura.value?.id !== id) return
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

  // The id of the invoice to follow, or null. An answer that keeps it "en proceso" does not restart.
  watch(
    () => (factura.value?.status === 'en-proceso' ? factura.value.id : null),
    (id) => {
      if (id === null) polling.stop()
      else void polling.start(id)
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
