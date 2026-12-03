import type { Servicio } from '@ecf/shared'
import {
  createServicio,
  listServicios,
  updateServicio,
} from '../servicios/servicios-request'
import { createServicios } from '../servicios/create-servicios'
import type {
  ServiciosLoads,
  ServiciosState,
  ServiciosStatus,
} from '../servicios/create-servicios'

/**
 * The services list for the pages (S1). `useState` keeps one list for the whole app, so
 * the list page and the modal see the same services and a save needs no second call (ADR 0117).
 * Components never call `$fetch`: they use this composable.
 */
export function useServicios() {
  const state: ServiciosState = {
    servicios: useState<Servicio[]>('servicios:list', () => []),
    status: useState<ServiciosStatus>('servicios:status', () => 'idle'),
    errorMessage: useState<string | null>('servicios:error', () => null),
    loads: useState<ServiciosLoads>('servicios:loads', () => ({
      latest: 0,
      savedDuringLoad: [],
    })),
  }

  const actions = createServicios({
    api: {
      list: () => listServicios(),
      create: (input) => createServicio(input),
      update: (id, input) => updateServicio(id, input),
    },
    state,
  })

  // `loads` is internal bookkeeping of createServicios, so the pages do not get it.
  const { loads: _loads, ...visible } = state
  return { ...visible, ...actions }
}
