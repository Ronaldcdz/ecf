// The typed client of the /api/facturas routes (S5, S14). Same pattern as the servicios client:
// a `fetcher` is passed in so tests use a fake, and every answer is checked with the schemas
// of `packages/shared`. A component never calls `$fetch` itself (CLAUDE.md).
import {
  errorMessageSchema,
  invoiceListSchema,
  invoiceSchema,
  invoiceStatusSchema,
  validationErrorsSchema,
} from '@ecf/shared'
import type {
  Invoice,
  InvoiceInput,
  InvoiceList,
  InvoiceListQuery,
  InvoiceStatusAnswer,
  ValidationErrors,
} from '@ecf/shared'
import { demoFetcher } from '../../../../demo/demo-fetcher'
import { toRouteQuery } from './invoice-list-query'

export type FacturasErrorKind = 'validation' | 'not-found' | 'unknown'

export class FacturasError extends Error {
  constructor(
    readonly kind: FacturasErrorKind,
    message: string,
    readonly fieldErrors?: ValidationErrors,
    options?: ErrorOptions,
  ) {
    super(message, options)
    this.name = 'FacturasError'
  }
}

// Exported so the emitted page shows the same text when a load fails for an unexpected reason.
export const LOAD_FAILED_MESSAGE =
  'No pudimos cargar la factura. Inténtalo de nuevo.'
const EMIT_FAILED = 'No pudimos emitir la factura. Inténtalo de nuevo.'
// Exported so the list shows the same text when a load fails for an unexpected reason.
export const LIST_FAILED_MESSAGE =
  'No pudimos cargar las facturas. Inténtalo de nuevo.'

// Exported so the toast of the automatic query shows the same text (ADR 0191).
export const STATUS_FAILED_MESSAGE = 'No pudimos consultar el estado.'

// Only the part of `$fetch` this client needs, so tests can pass a fake.
export type Fetcher = (
  url: string,
  options: {
    method: 'GET' | 'POST'
    body?: InvoiceInput
    query?: Record<string, string | string[]>
    retry?: number
  },
) => Promise<unknown>

const defaultFetcher: Fetcher = demoFetcher

// Copied from the servicios client on purpose: a layer does not import another layer's files.
function answerOf(
  error: unknown,
): { status: number; data: unknown } | undefined {
  if (typeof error !== 'object' || error === null) return undefined
  const { status, statusCode, data } = error as Record<string, unknown>
  const code = typeof status === 'number' ? status : statusCode
  return typeof code === 'number' ? { status: code, data } : undefined
}

/** "Emitir": 201 gives the emitted invoice; 400 the messages of each field (`lines.0.quantity` for a line). */
export async function emitFactura(
  input: InvoiceInput,
  fetcher: Fetcher = defaultFetcher,
): Promise<Invoice> {
  let answer: unknown
  try {
    answer = await fetcher('/api/facturas', { method: 'POST', body: input })
  } catch (error) {
    const failed = answerOf(error)
    if (failed?.status === 400) {
      const fieldErrors = validationErrorsSchema.safeParse(failed.data)
      if (fieldErrors.success) {
        throw new FacturasError(
          'validation',
          'Revisa los datos de la factura.',
          fieldErrors.data,
        )
      }
    }
    throw new FacturasError('unknown', EMIT_FAILED)
  }

  const invoice = invoiceSchema.safeParse(answer)
  if (!invoice.success) throw new FacturasError('unknown', EMIT_FAILED)
  return invoice.data
}

/** One emitted invoice; 404 gives the message of the route. */
export async function getFactura(
  id: string,
  fetcher: Fetcher = defaultFetcher,
): Promise<Invoice> {
  let answer: unknown
  try {
    // Encoded so an id with '/' or '?' cannot point the request at another route.
    answer = await fetcher(`/api/facturas/${encodeURIComponent(id)}`, {
      method: 'GET',
    })
  } catch (error) {
    const failed = answerOf(error)
    if (failed?.status === 404) {
      const message = errorMessageSchema.safeParse(failed.data)
      if (message.success)
        throw new FacturasError('not-found', message.data.message)
    }
    throw new FacturasError('unknown', LOAD_FAILED_MESSAGE)
  }

  const invoice = invoiceSchema.safeParse(answer)
  if (!invoice.success) throw new FacturasError('unknown', LOAD_FAILED_MESSAGE)
  return invoice.data
}

/** One page of the list (listado S4; ADR 0158): the filters and the page go as query params, as in the URL. */
export async function listFacturas(
  query: InvoiceListQuery,
  fetcher: Fetcher = defaultFetcher,
): Promise<InvoiceList> {
  let answer: unknown
  try {
    answer = await fetcher('/api/facturas', {
      method: 'GET',
      query: toRouteQuery(query),
    })
  } catch {
    throw new FacturasError('unknown', LIST_FAILED_MESSAGE)
  }

  const list = invoiceListSchema.safeParse(answer)
  if (!list.success) throw new FacturasError('unknown', LIST_FAILED_MESSAGE)
  return list.data
}

/** What the DGII answered about one invoice (estado S5; ADR 0190). */
export async function getInvoiceStatus(
  id: string,
  fetcher: Fetcher = defaultFetcher,
): Promise<InvoiceStatusAnswer> {
  let answer: unknown
  try {
    answer = await fetcher(`/api/facturas/${encodeURIComponent(id)}/estado`, {
      method: 'GET',
      // `$fetch` retries a failed GET once on its own; here each try is one request (ADR 0184).
      retry: 0,
    })
  } catch (error) {
    throw new FacturasError('unknown', STATUS_FAILED_MESSAGE, undefined, {
      cause: error,
    })
  }

  const status = invoiceStatusSchema.safeParse(answer)
  if (!status.success)
    throw new FacturasError('unknown', STATUS_FAILED_MESSAGE, undefined, {
      cause: status.error,
    })
  return status.data
}
