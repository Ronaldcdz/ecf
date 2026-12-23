// The one store the routes share while the dev server runs; they go away in T12 (ADR 0226).
// It starts with the 25 sample invoices dated relative to the day the server starts, and its
// e-NCF range counts as authorized that day.
import { todayInSantoDomingo } from '@ecf/shared'
import { facturasSeed } from '../../demo/facturas-seed'
import { createFacturasStore } from '../../demo/facturas-store'
import { clientesStore } from './clientes-store'
import { serviciosStore } from './servicios-store'

export { createFacturasStore }

export const facturasStore = createFacturasStore({
  clientes: clientesStore,
  servicios: serviciosStore,
  sequenceAuthorizedOn: todayInSantoDomingo(),
  seed: facturasSeed(todayInSantoDomingo()),
})
