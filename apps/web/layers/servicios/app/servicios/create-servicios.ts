// The state of the services list and what changes it (S1, S14; same as clientes, ADR 0117). The browser pieces
// (`api`, `state`) are passed in, so tests use small fakes.
import { sortServicios } from '@ecf/shared'
import type { Servicio, ServicioInput } from '@ecf/shared'
import type { Ref } from 'vue'
import { upsertServicio } from './servicios-list'

// The states of the list page: idle (nothing asked yet), loading, success (the page shows
// the table, or its empty state when there are no services) and error.
export type ServiciosStatus = 'idle' | 'loading' | 'success' | 'error'

export interface ServiciosApi {
  list: () => Promise<Servicio[]>
  create: (input: ServicioInput) => Promise<Servicio>
  update: (id: string, input: ServicioInput) => Promise<Servicio>
}

export interface ServiciosState {
  servicios: Ref<Servicio[]>
  status: Ref<ServiciosStatus>
  errorMessage: Ref<string | null>
}

export interface ServiciosDependencies {
  api: ServiciosApi
  state: ServiciosState
}

export function createServicios({ api, state }: ServiciosDependencies) {
  return {
    async load(): Promise<void> {
      state.status.value = 'loading'
      state.errorMessage.value = null
      try {
        state.servicios.value = sortServicios(await api.list())
        state.status.value = 'success'
      } catch (error) {
        // The old list stays, so a failed reload does not wipe what the user already saw.
        state.errorMessage.value =
          error instanceof Error
            ? error.message
            : 'No pudimos cargar los servicios.'
        state.status.value = 'error'
      }
    },

    // A failed save throws to the form (it shows the messages of each field) and does not
    // touch the list or its state: the list page is still fine.
    async create(input: ServicioInput): Promise<Servicio> {
      const saved = await api.create(input)
      state.servicios.value = upsertServicio(state.servicios.value, saved)
      return saved
    },

    async update(id: string, input: ServicioInput): Promise<Servicio> {
      const saved = await api.update(id, input)
      state.servicios.value = upsertServicio(state.servicios.value, saved)
      return saved
    },
  }
}
