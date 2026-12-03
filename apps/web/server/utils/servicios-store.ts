// The in-memory list behind the mock /api/servicios routes (S13, ADR 0131).
// Same shape as `clientes-store`: the rules live in plain functions, so Vitest tests them
// without starting the server; the route files only read the body and set the status.
import { randomUUID } from 'node:crypto'
import {
  servicioInputSchema,
  sortServicios,
  validationErrorsFrom,
} from '@ecf/shared'
import type {
  ErrorMessage,
  Servicio,
  ServicioData,
  ValidationErrors,
} from '@ecf/shared'
import { SEED_SERVICIOS } from './servicios-seed'

export type ServiciosListResult = { status: 200; body: Servicio[] }
export type ServiciosCreateResult =
  { status: 201; body: Servicio } | { status: 400; body: ValidationErrors }
export type ServiciosUpdateResult =
  | { status: 200; body: Servicio }
  | { status: 400; body: ValidationErrors }
  | { status: 404; body: ErrorMessage }

export interface ServiciosStore {
  list(): ServiciosListResult
  create(body: unknown): ServiciosCreateResult
  update(id: string, body: unknown): ServiciosUpdateResult
}

type Checked =
  { ok: true; data: ServicioData } | { ok: false; errors: ValidationErrors }

// One schema for create and update (ADR 0131). Repeated names are allowed (ADR 0128),
// so unlike clientes there is no duplicate check.
function check(body: unknown): Checked {
  // Not an object: read it as an object with every field missing, so the 400 names the
  // fields (same as clientes and login).
  const isObject =
    typeof body === 'object' && body !== null && !Array.isArray(body)
  const parsed = servicioInputSchema.safeParse(isObject ? body : {})
  if (!parsed.success) {
    return { ok: false, errors: validationErrorsFrom(parsed.error) }
  }
  return { ok: true, data: parsed.data }
}

export function createServiciosStore(
  seed: readonly Servicio[],
): ServiciosStore {
  // Copies of every service, so a create or an update never changes the seed constant.
  let servicios: Servicio[] = seed.map((s) => ({ ...s }))

  return {
    // Sorted by name, A to Z (S12, ADR 0130), with the rule shared with the browser.
    // Copies too, so a caller that changes a returned service does not change the store.
    list() {
      return {
        status: 200,
        body: sortServicios(servicios).map((s) => ({ ...s })),
      }
    },

    create(body) {
      const checked = check(body)
      if (!checked.ok) return { status: 400, body: checked.errors }
      const servicio: Servicio = { ...checked.data, id: randomUUID() }
      servicios = [...servicios, servicio]
      return { status: 201, body: servicio }
    },

    // The id comes from the URL. The schema already drops an `id` in the body, and `id` goes
    // last in the object, so the URL id wins even if that ever changes.
    update(id, body) {
      // 404 first: there is nothing to validate against a service that does not exist.
      if (!servicios.some((s) => s.id === id)) {
        return { status: 404, body: { message: 'No existe ese servicio.' } }
      }
      const checked = check(body)
      if (!checked.ok) return { status: 400, body: checked.errors }
      const servicio: Servicio = { ...checked.data, id }
      servicios = servicios.map((s) => (s.id === id ? servicio : s))
      return { status: 200, body: servicio }
    },
  }
}

// The one store the routes share while the dev server runs. It starts from the seed,
// so every restart leaves the mock in a known state (ADR 0131).
export const serviciosStore = createServiciosStore(SEED_SERVICIOS)
