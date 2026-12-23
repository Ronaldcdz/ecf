// The demo's backend in the browser: the one entry point the request modules of the three layers
// use as their fetcher instead of `$fetch` (ADR 0226). Same paths, methods, query, body,
// statuses and answers as the API of Phase 3, after a simulated delay. Browser only: on the
// server every visitor would share one copy of the data.
import { simulateClientesDelay } from './clientes-delay'
import { createDemoDatabase } from './demo-database'
import type { DemoStorage, DemoStores } from './demo-database'
import { simulateFacturasDelay } from './facturas-delay'
import { simulateServiciosDelay } from './servicios-delay'
import { SIMULATION_HOOK } from './simulation'
import type { SimulationHook } from './simulation'

export interface DemoRequest {
  method: 'GET' | 'POST' | 'PUT'
  body?: unknown
  query?: Record<string, string | string[]>
  /** Accepted because `$fetch` has it; here every call is one try anyway. */
  retry?: number
}

export type DemoFetcher = (
  url: string,
  options: DemoRequest,
) => Promise<unknown>

/** A 4xx, with the `status` and `data` that the request modules read from a `$fetch` error. */
export class DemoHttpError extends Error {
  constructor(
    readonly status: number,
    readonly data: unknown,
  ) {
    super(`The demo answered ${status}.`)
    this.name = 'DemoHttpError'
  }
}

export interface DemoFetcherDeps {
  storage?: DemoStorage
  /** Milliseconds since 1970. */
  now?: () => number
  delay?: () => Promise<void>
}

type Answer = { status: number; body: unknown }
type Route = (stores: DemoStores, request: DemoRequest) => Answer

// Asked for on every use: nothing touches `window` when this module is imported (pages are also
// rendered on the server), and a browser that refuses the storage throws where it is caught.
const browserStorage: DemoStorage = {
  getItem: (key) => window.localStorage.getItem(key),
  setItem: (key, value) => window.localStorage.setItem(key, value),
}

const DELAYS = {
  clientes: simulateClientesDelay,
  servicios: simulateServiciosDelay,
  facturas: simulateFacturasDelay,
} as const

type Resource = keyof typeof DELAYS

const isResource = (value: string): value is Resource =>
  Object.hasOwn(DELAYS, value)

// Clientes and servicios have the same three routes.
function catalogRoute(
  resource: 'clientes' | 'servicios',
  method: DemoRequest['method'],
  id: string | undefined,
): Route | undefined {
  if (id === undefined) {
    if (method === 'GET') return (stores) => stores[resource].list()
    if (method === 'POST') {
      return (stores, { body }) => stores[resource].create(body)
    }
  } else if (method === 'PUT') {
    return (stores, { body }) => stores[resource].update(id, body)
  }
}

function facturasRoute(
  method: DemoRequest['method'],
  id: string | undefined,
  action: string | undefined,
): Route | undefined {
  if (id === undefined) {
    if (method === 'GET') {
      return (stores, { query }) => stores.facturas.list(query ?? {})
    }
    if (method === 'POST') {
      return (stores, { body }) => stores.facturas.create(body)
    }
  } else if (method === 'GET') {
    if (action === undefined) return (stores) => stores.facturas.get(id)
    if (action === 'estado') return (stores) => stores.facturas.statusOf(id)
  }
}

function simulationHook(): SimulationHook | undefined {
  if (typeof window === 'undefined') return undefined
  return (window as unknown as Record<string, SimulationHook | undefined>)[
    SIMULATION_HOOK
  ]
}

function withQuery(url: string, query: DemoRequest['query'] = {}): string {
  const params = new URLSearchParams(
    Object.entries(query).flatMap(([key, value]) =>
      [value].flat().map((one): [string, string] => [key, one]),
    ),
  ).toString()
  return params ? `${url}?${params}` : url
}

// The value as it would arrive over HTTP, so nothing is shared with the caller.
const overTheWire = (value: unknown): unknown =>
  value === undefined ? undefined : JSON.parse(JSON.stringify(value))

export function createDemoFetcher({
  storage = browserStorage,
  now = Date.now,
  delay,
}: DemoFetcherDeps = {}): DemoFetcher {
  const database = createDemoDatabase({ storage, now })

  return async (url, options) => {
    // Development only: the build sets `import.meta.dev` to false and drops the hook.
    if (import.meta.dev) {
      const simulated = await simulationHook()?.({
        method: options.method,
        url: withQuery(url, options.query),
      })
      if (simulated) {
        if (simulated.status >= 400) {
          throw new DemoHttpError(simulated.status, simulated.json)
        }
        return simulated.json
      }
    }

    const [root, api, resource, id, action, ...rest] = url.split('/')
    const route =
      root === '' &&
      api === 'api' &&
      resource !== undefined &&
      isResource(resource) &&
      rest.length === 0
        ? resource === 'facturas'
          ? facturasRoute(options.method, id, action)
          : action === undefined
            ? catalogRoute(resource, options.method, id)
            : undefined
        : undefined
    if (!route) throw new DemoHttpError(404, undefined)

    const request = { ...options, body: overTheWire(options.body) }
    await (delay ?? DELAYS[resource as Resource])()

    const answer = database.run((stores) => route(stores, request))
    if (answer.status >= 400) {
      throw new DemoHttpError(answer.status, overTheWire(answer.body))
    }
    return overTheWire(answer.body)
  }
}

export const demoFetcher = createDemoFetcher()
