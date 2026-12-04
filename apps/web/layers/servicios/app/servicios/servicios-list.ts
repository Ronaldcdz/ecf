import { sortServicios } from '@ecf/shared'
import type { Servicio } from '@ecf/shared'

/**
 * The list after a save, with no second call to the API (ADR 0117): the saved service
 * replaces the one with the same id, or is added, and the list is sorted A to Z again with
 * the same rule as the server (`sortServicios`). The list it receives is not changed.
 */
export function upsertServicio(
  list: readonly Servicio[],
  saved: Servicio,
): Servicio[] {
  return sortServicios([...list.filter((s) => s.id !== saved.id), saved])
}
