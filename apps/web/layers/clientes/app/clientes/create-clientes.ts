// The state of the clients list and what changes it (S3, ADR 0117). The browser pieces
// (`api`, `state`) are passed in, so tests use small fakes.
import { sortClientes } from '@ecf/shared'
import type { Cliente, ClienteInput } from '@ecf/shared'
import type { Ref } from 'vue'
import { upsertCliente } from './clientes-list'

// The states of the list page: idle (nothing asked yet), loading, success (the page shows
// the table, or its empty state when there are no clients) and error.
export type ClientesStatus = 'idle' | 'loading' | 'success' | 'error'

export interface ClientesApi {
  list: () => Promise<Cliente[]>
  create: (input: ClienteInput) => Promise<Cliente>
  update: (id: string, input: ClienteInput) => Promise<Cliente>
}

export interface ClientesState {
  clientes: Ref<Cliente[]>
  status: Ref<ClientesStatus>
  errorMessage: Ref<string | null>
}

export interface ClientesDependencies {
  api: ClientesApi
  state: ClientesState
}

export function createClientes({ api, state }: ClientesDependencies) {
  return {
    async load(): Promise<void> {
      state.status.value = 'loading'
      state.errorMessage.value = null
      try {
        state.clientes.value = sortClientes(await api.list())
        state.status.value = 'success'
      } catch (error) {
        // The old list stays, so a failed reload does not wipe what the user already saw.
        state.errorMessage.value =
          error instanceof Error
            ? error.message
            : 'No pudimos cargar los clientes.'
        state.status.value = 'error'
      }
    },

    // A failed save throws to the form (it shows the messages of each field) and does not
    // touch the list or its state: the list page is still fine.
    async create(input: ClienteInput): Promise<Cliente> {
      const saved = await api.create(input)
      state.clientes.value = upsertCliente(state.clientes.value, saved)
      return saved
    },

    async update(id: string, input: ClienteInput): Promise<Cliente> {
      const saved = await api.update(id, input)
      state.clientes.value = upsertCliente(state.clientes.value, saved)
      return saved
    },
  }
}
