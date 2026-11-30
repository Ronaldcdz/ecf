import type { Cliente } from '@ecf/shared'
import {
  createCliente,
  listClientes,
  updateCliente,
} from '../clientes/clientes-request'
import { createClientes } from '../clientes/create-clientes'
import type { ClientesState, ClientesStatus } from '../clientes/create-clientes'

/**
 * The clients list for the pages (S1, S3). `useState` keeps one list for the whole app, so
 * the list page and the modal see the same clients and a save needs no second call (ADR 0117).
 * Components never call `$fetch`: they use this composable.
 */
export function useClientes() {
  const state: ClientesState = {
    clientes: useState<Cliente[]>('clientes:list', () => []),
    status: useState<ClientesStatus>('clientes:status', () => 'idle'),
    errorMessage: useState<string | null>('clientes:error', () => null),
  }

  const actions = createClientes({
    api: {
      list: () => listClientes(),
      create: (input) => createCliente(input),
      update: (id, input) => updateCliente(id, input),
    },
    state,
  })

  return { ...state, ...actions }
}
