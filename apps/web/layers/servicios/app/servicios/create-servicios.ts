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

// Overlapping calls (reviews R3-001). Each load gets a number in `latest`; only the latest one may
// write the list, so an older answer that arrives last never replaces newer data. Services saved
// while a load waits go in `savedDuringLoad` and are put back on top of its answer, because that
// answer may come from before the save. It lives in the shared state, not in each instance: the
// list page and the modal each call useServicios(), and their loads and saves must see each other.
export interface ServiciosLoads {
  latest: number
  savedDuringLoad: Servicio[]
}

export interface ServiciosState {
  servicios: Ref<Servicio[]>
  status: Ref<ServiciosStatus>
  errorMessage: Ref<string | null>
  loads: Ref<ServiciosLoads>
}

export interface ServiciosDependencies {
  api: ServiciosApi
  state: ServiciosState
  // Where an unexpected failure is reported, so a bug is not hidden behind the generic text
  // (review R4-001). The browser console by default; tests pass a spy.
  reportError?: (error: unknown) => void
}

export function createServicios({
  api,
  state,
  reportError = (error) => console.error(error),
}: ServiciosDependencies) {
  // Reporting is a side task: a reporter that breaks must not break the load (review R3-002).
  function report(error: unknown): void {
    try {
      reportError(error)
    } catch {
      // Nothing else to do: the user still gets the load message.
    }
  }

  function keepSaved(saved: Servicio): void {
    state.servicios.value = upsertServicio(state.servicios.value, saved)
    state.loads.value.savedDuringLoad.push(saved)
  }

  return {
    async load(): Promise<void> {
      const loads = state.loads.value
      const thisLoad = ++loads.latest
      loads.savedDuringLoad = []
      state.status.value = 'loading'
      state.errorMessage.value = null
      try {
        const servicios = await api.list()
        if (thisLoad !== state.loads.value.latest) return
        state.servicios.value = state.loads.value.savedDuringLoad.reduce(
          (list, saved) => upsertServicio(list, saved),
          sortServicios(servicios),
        )
        state.status.value = 'success'
      } catch (error) {
        // Only a ServiciosError carries a text written for the user; anything else (a bug,
        // a value that is not an Error) is reported first, even from a load a newer one replaced.
        const expected = error instanceof ServiciosError
        if (!expected) report(error)
        if (thisLoad !== state.loads.value.latest) return
        // The old list stays, so a failed reload does not wipe what the user already saw.
        state.errorMessage.value = expected
          ? error.message
          : LOAD_FAILED_MESSAGE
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
