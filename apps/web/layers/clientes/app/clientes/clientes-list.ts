import { sortClientes } from '@ecf/shared'
import type { Cliente } from '@ecf/shared'

/**
 * The list after a save, with no second call to the API (ADR 0117): the saved client
 * replaces the one with the same id, or is added, and the list is sorted A to Z again with
 * the same rule as the server (`sortClientes`). The list it receives is not changed.
 */
export function upsertCliente(
  list: readonly Cliente[],
  saved: Cliente,
): Cliente[] {
  return sortClientes([...list.filter((c) => c.id !== saved.id), saved])
}
