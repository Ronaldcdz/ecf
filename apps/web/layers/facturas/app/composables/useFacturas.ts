import type { Invoice } from '@ecf/shared'
import { emitFactura, getFactura } from '../facturas/facturas-request'
import { createFacturas } from '../facturas/create-facturas'
import type { FacturasState, FacturasStatus } from '../facturas/create-facturas'

/**
 * The invoice for the "Nueva factura" form and the emitted page (S5). `useState` keeps one invoice for the
 * whole app, so after "Emitir" the emitted page shows it with no second call (same idea as ADR 0117).
 * Components never call `$fetch`: they use this composable.
 */
export function useFacturas() {
  const state: FacturasState = {
    factura: useState<Invoice | null>('facturas:current', () => null),
    status: useState<FacturasStatus>('facturas:status', () => 'idle'),
    errorMessage: useState<string | null>('facturas:error', () => null),
    latestLoad: useState<number>('facturas:latest-load', () => 0),
  }

  const actions = createFacturas({
    api: { emit: (input) => emitFactura(input), get: (id) => getFactura(id) },
    state,
  })

  // `latestLoad` is internal bookkeeping of createFacturas, so the pages do not get it.
  const { latestLoad: _latestLoad, ...visible } = state
  return { ...visible, ...actions }
}
