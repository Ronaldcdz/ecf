// The in-memory list behind the mock /api/clientes routes (S12, S13, ADR 0098).
// The rules live in plain functions, like `loginAttempt`, so Vitest tests them without
// starting the server; the route files only read the body and set the status.
import { randomUUID } from 'node:crypto'
import {
  clienteInputSchema,
  duplicateDocumentErrors,
  validationErrorsFrom,
} from '@ecf/shared'
import type { Cliente, ErrorMessage, ValidationErrors } from '@ecf/shared'
import { SEED_CLIENTES } from './clientes-seed'

export type ListResult = { status: 200; body: Cliente[] }
export type CreateResult =
  { status: 201; body: Cliente } | { status: 400; body: ValidationErrors }
export type UpdateResult =
  | { status: 200; body: Cliente }
  | { status: 400; body: ValidationErrors }
  | { status: 404; body: ErrorMessage }

export interface ClientesStore {
  list(): ListResult
  create(body: unknown): CreateResult
  update(id: string, body: unknown): UpdateResult
}

type Checked =
  | { ok: true; data: Omit<Cliente, 'id'> }
  | { ok: false; errors: ValidationErrors }

export function createClientesStore(seed: readonly Cliente[]): ClientesStore {
  // A copy, so the seed constant is never changed by a create or an update.
  let clientes: Cliente[] = [...seed]

  // One schema for create and update (ADR 0097), then the duplicate check (ADR 0092).
  // `ownId` is the client being edited: its own document is not a duplicate.
  function check(body: unknown, ownId?: string): Checked {
    // Not an object: read it as an object with every field missing, so the 400 names the
    // fields (same as the login route).
    const isObject =
      typeof body === 'object' && body !== null && !Array.isArray(body)
    const parsed = clienteInputSchema.safeParse(isObject ? body : {})
    if (!parsed.success) {
      return { ok: false, errors: validationErrorsFrom(parsed.error) }
    }
    const data = parsed.data
    const taken = clientes.some(
      (c) => c.documentNumber === data.documentNumber && c.id !== ownId,
    )
    if (taken) {
      return { ok: false, errors: duplicateDocumentErrors(data.documentType) }
    }
    return { ok: true, data }
  }

  return {
    // Sorted by razón social, A to Z (S14). `localeCompare('es')` ignores accents and case,
    // so "Ávila" sits with the A's. A copy is returned so the caller cannot change the list.
    list() {
      const sorted = [...clientes].sort((a, b) =>
        a.businessName.localeCompare(b.businessName, 'es'),
      )
      return { status: 200, body: sorted }
    },

    create(body) {
      const checked = check(body)
      if (!checked.ok) return { status: 400, body: checked.errors }
      const cliente: Cliente = { id: randomUUID(), ...checked.data }
      clientes = [...clientes, cliente]
      return { status: 201, body: cliente }
    },

    // The id comes from the URL; an `id` in the body is dropped by the schema.
    update(id, body) {
      // 404 first: there is nothing to validate against a client that does not exist.
      if (!clientes.some((c) => c.id === id)) {
        return { status: 404, body: { message: 'No existe ese cliente.' } }
      }
      const checked = check(body, id)
      if (!checked.ok) return { status: 400, body: checked.errors }
      const cliente: Cliente = { id, ...checked.data }
      clientes = clientes.map((c) => (c.id === id ? cliente : c))
      return { status: 200, body: cliente }
    },
  }
}

// The one store the routes share while the dev server runs. It starts from the seed,
// so every restart leaves the mock in a known state (ADR 0098).
export const clientesStore = createClientesStore(SEED_CLIENTES)
