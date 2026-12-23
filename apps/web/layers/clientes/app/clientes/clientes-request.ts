// The typed client of the /api/clientes routes (S12). Same pattern as the login client:
// a `fetcher` is passed in so tests use a fake, and every answer is checked with the schemas
// of `packages/shared`. A component never calls `$fetch` itself (CLAUDE.md).
import {
  clienteSchema,
  clientesSchema,
  errorMessageSchema,
  validationErrorsSchema,
} from '@ecf/shared'
import type { Cliente, ClienteInput, ValidationErrors } from '@ecf/shared'
import { demoFetcher } from '../../../../demo/demo-fetcher'

export type ClientesErrorKind = 'validation' | 'not-found' | 'unknown'

export class ClientesError extends Error {
  constructor(
    readonly kind: ClientesErrorKind,
    message: string,
    readonly fieldErrors?: ValidationErrors,
  ) {
    super(message)
    this.name = 'ClientesError'
  }
}

const LOAD_FAILED = 'No pudimos cargar los clientes. Inténtalo de nuevo.'
const SAVE_FAILED = 'No pudimos guardar el cliente. Inténtalo de nuevo.'

// Only the part of `$fetch` this client needs, so tests can pass a fake.
export type Fetcher = (
  url: string,
  options: { method: 'GET' | 'POST' | 'PUT'; body?: ClienteInput },
) => Promise<unknown>

const defaultFetcher: Fetcher = demoFetcher

// Copied from the auth layer's client on purpose: a layer does not import another layer's files.
function answerOf(
  error: unknown,
): { status: number; data: unknown } | undefined {
  if (typeof error !== 'object' || error === null) return undefined
  const { status, statusCode, data } = error as Record<string, unknown>
  const code = typeof status === 'number' ? status : statusCode
  return typeof code === 'number' ? { status: code, data } : undefined
}

// The failure of a save (create or edit): 400 gives the messages of each field, 404 the
// message of the route, anything else a generic message.
function saveFailureFrom(error: unknown): ClientesError {
  const answer = answerOf(error)

  if (answer?.status === 400) {
    const fieldErrors = validationErrorsSchema.safeParse(answer.data)
    if (fieldErrors.success) {
      return new ClientesError(
        'validation',
        'Revisa los datos del formulario.',
        fieldErrors.data,
      )
    }
  }
  if (answer?.status === 404) {
    const message = errorMessageSchema.safeParse(answer.data)
    if (message.success) {
      return new ClientesError('not-found', message.data.message)
    }
  }
  return new ClientesError('unknown', SAVE_FAILED)
}

async function save(
  url: string,
  method: 'POST' | 'PUT',
  input: ClienteInput,
  fetcher: Fetcher,
): Promise<Cliente> {
  let answer: unknown
  try {
    answer = await fetcher(url, { method, body: input })
  } catch (error) {
    throw saveFailureFrom(error)
  }

  const cliente = clienteSchema.safeParse(answer)
  if (!cliente.success) throw new ClientesError('unknown', SAVE_FAILED)
  return cliente.data
}

export async function listClientes(
  fetcher: Fetcher = defaultFetcher,
): Promise<Cliente[]> {
  let answer: unknown
  try {
    answer = await fetcher('/api/clientes', { method: 'GET' })
  } catch {
    throw new ClientesError('unknown', LOAD_FAILED)
  }

  const clientes = clientesSchema.safeParse(answer)
  if (!clientes.success) throw new ClientesError('unknown', LOAD_FAILED)
  return clientes.data
}

export function createCliente(
  input: ClienteInput,
  fetcher: Fetcher = defaultFetcher,
): Promise<Cliente> {
  return save('/api/clientes', 'POST', input, fetcher)
}

export function updateCliente(
  id: string,
  input: ClienteInput,
  fetcher: Fetcher = defaultFetcher,
): Promise<Cliente> {
  return save(`/api/clientes/${id}`, 'PUT', input, fetcher)
}
