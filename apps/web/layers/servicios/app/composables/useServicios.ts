import type { Servicio } from '@ecf/shared'
import {
  createServicio,
  listServicios,
  updateServicio,
} from '../servicios/servicios-request'
import { createServicios } from '../servicios/create-servicios'
import type {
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
  }

  const actions = createServicios({
    api: {
      list: () => listServicios(),
      create: (input) => createServicio(input),
      update: (id, input) => updateServicio(id, input),
    },
    state,
  })

  return { ...state, ...actions }
}
