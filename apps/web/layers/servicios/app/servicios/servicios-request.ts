// The typed client of the /api/servicios routes (S1, S13). Same pattern as the clientes client:
// a `fetcher` is passed in so tests use a fake, and every answer is checked with the schemas
// of `packages/shared`. A component never calls `$fetch` itself (CLAUDE.md).
import {
  servicioSchema,
  serviciosSchema,
  errorMessageSchema,
  validationErrorsSchema,
} from '@ecf/shared'
import type { Servicio, ServicioInput, ValidationErrors } from '@ecf/shared'
import { demoFetcher } from '../../../../demo/demo-fetcher'

export type ServiciosErrorKind = 'validation' | 'not-found' | 'unknown'

export class ServiciosError extends Error {
  constructor(
    readonly kind: ServiciosErrorKind,
    message: string,
    readonly fieldErrors?: ValidationErrors,
  ) {
    super(message)
    this.name = 'ServiciosError'
  }
}

// Exported so the list state shows the same text when a load fails for an unexpected reason.
export const LOAD_FAILED_MESSAGE =
  'No pudimos cargar los servicios. Inténtalo de nuevo.'
const SAVE_FAILED = 'No pudimos guardar el servicio. Inténtalo de nuevo.'

// Only the part of `$fetch` this service needs, so tests can pass a fake.
export type Fetcher = (
  url: string,
  options: { method: 'GET' | 'POST' | 'PUT'; body?: ServicioInput },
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
function saveFailureFrom(error: unknown): ServiciosError {
  const answer = answerOf(error)

  if (answer?.status === 400) {
    const fieldErrors = validationErrorsSchema.safeParse(answer.data)
    if (fieldErrors.success) {
      return new ServiciosError(
        'validation',
        'Revisa los datos del formulario.',
        fieldErrors.data,
      )
    }
  }
  if (answer?.status === 404) {
    const message = errorMessageSchema.safeParse(answer.data)
    if (message.success) {
      return new ServiciosError('not-found', message.data.message)
    }
  }
  return new ServiciosError('unknown', SAVE_FAILED)
}

async function save(
  url: string,
  method: 'POST' | 'PUT',
  input: ServicioInput,
  fetcher: Fetcher,
): Promise<Servicio> {
  let answer: unknown
  try {
    answer = await fetcher(url, { method, body: input })
  } catch (error) {
    throw saveFailureFrom(error)
  }

  const servicio = servicioSchema.safeParse(answer)
  if (!servicio.success) throw new ServiciosError('unknown', SAVE_FAILED)
  return servicio.data
}

export async function listServicios(
  fetcher: Fetcher = defaultFetcher,
): Promise<Servicio[]> {
  let answer: unknown
  try {
    answer = await fetcher('/api/servicios', { method: 'GET' })
  } catch {
    throw new ServiciosError('unknown', LOAD_FAILED_MESSAGE)
  }

  const servicios = serviciosSchema.safeParse(answer)
  if (!servicios.success)
    throw new ServiciosError('unknown', LOAD_FAILED_MESSAGE)
  return servicios.data
}

export function createServicio(
  input: ServicioInput,
  fetcher: Fetcher = defaultFetcher,
): Promise<Servicio> {
  return save('/api/servicios', 'POST', input, fetcher)
}

export function updateServicio(
  id: string,
  input: ServicioInput,
  fetcher: Fetcher = defaultFetcher,
): Promise<Servicio> {
  // Encoded so an id with '/' or '?' cannot point the request at another route.
  return save(`/api/servicios/${encodeURIComponent(id)}`, 'PUT', input, fetcher)
}
