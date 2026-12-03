// The state of the services list and what changes it (S1, S14; same as clientes, ADR 0117). The browser pieces
// (`api`, `state`) are passed in, so tests use small fakes.
import { sortServicios } from '@ecf/shared'
import type { Servicio, ServicioInput } from '@ecf/shared'
import type { Ref } from 'vue'
import { upsertServicio } from './servicios-list'
import { LOAD_FAILED_MESSAGE, ServiciosError } from './servicios-request'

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
  // Overlapping calls (review R3-001). Each load gets a number; only the latest one may write
  // the state, so an older answer that arrives last never replaces newer data.
  let latestLoad = 0
  // Services saved while a load waits: the load's answer may come from before the save, so they
  // are put back on top of it. The list starts empty at each load.
  let savedDuringLoad: Servicio[] = []

  function keepSaved(saved: Servicio): void {
    state.servicios.value = upsertServicio(state.servicios.value, saved)
    savedDuringLoad.push(saved)
  }

  return {
    async load(): Promise<void> {
      const thisLoad = ++latestLoad
      savedDuringLoad = []
      state.status.value = 'loading'
      state.errorMessage.value = null
      try {
        const servicios = await api.list()
        if (thisLoad !== latestLoad) return
        state.servicios.value = savedDuringLoad.reduce(
          upsertServicio,
          sortServicios(servicios),
        )
        state.status.value = 'success'
      } catch (error) {
        if (thisLoad !== latestLoad) return
        // The old list stays, so a failed reload does not wipe what the user already saw.
        // Only a ServiciosError carries a text written for the user; anything else (a bug,
        // a value that is not an Error) gets the Spanish load message (review R2-001).
        state.errorMessage.value =
          error instanceof ServiciosError ? error.message : LOAD_FAILED_MESSAGE
        state.status.value = 'error'
      }
    },

    // A failed save throws to the form (it shows the messages of each field) and does not
    // touch the list or its state: the list page is still fine.
    async create(input: ServicioInput): Promise<Servicio> {
      const saved = await api.create(input)
      keepSaved(saved)
      return saved
    },

    async update(id: string, input: ServicioInput): Promise<Servicio> {
      const saved = await api.update(id, input)
      keepSaved(saved)
      return saved
    },
  }
}
