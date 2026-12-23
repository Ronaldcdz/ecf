/**
 * What `page.route` did when the demo had a server: the demo now answers inside the page (ADR 0226),
 * so a test stands in front of it through the development-only hook of `demo/simulation.ts`.
 */
import type { Page } from '@playwright/test'
import { createDemoDatabase } from '../demo/demo-database'
import type { DemoStores } from '../demo/demo-database'
import { SIMULATION_HOOK } from '../demo/simulation'
import type { SimulatedRequest, Simulation } from '../demo/simulation'

export interface DemoRoute {
  request(): { method(): string; url(): string }
  /** Answers instead of the demo, at once; status 200 by default. */
  fulfill(response: { status?: number; json: unknown }): Promise<void>
  /** The demo answers; no other handler is asked. */
  continue(): Promise<void>
  /** The handler registered before this one is asked; with none, the demo answers. */
  fallback(): Promise<void>
}

// A glob such as `**/api/facturas/*`, or a test of the URL; both see the path and the query.
type Matcher = string | ((url: URL) => boolean)
type Handler = (route: DemoRoute) => unknown

const routes = new WeakMap<Page, { matcher: Matcher; handler: Handler }[]>()

function matches(matcher: Matcher, url: URL): boolean {
  if (typeof matcher !== 'string') return matcher(url)
  const pattern = matcher
    .replace(/[.+?^${}()|[\]\\]/g, '\\$&')
    .replace(/\*\*?/g, (stars) => (stars === '**' ? '.*' : '[^/]*'))
  return new RegExp(`^${pattern}$`).test(url.href)
}

async function dispatch(
  page: Page,
  request: SimulatedRequest,
): Promise<Simulation> {
  const url = new URL(request.url, 'http://demo')
  // Last registered first, as `page.route` does.
  for (const { matcher, handler } of [...(routes.get(page) ?? [])].reverse()) {
    if (!matches(matcher, url)) continue
    let outcome: { answer: Simulation } | 'fallback' | undefined
    await handler({
      request: () => ({ method: () => request.method, url: () => url.href }),
      fulfill: async ({ status = 200, json }) => {
        outcome = { answer: { status, json } }
      },
      continue: async () => {
        outcome = { answer: null }
      },
      fallback: async () => {
        outcome = 'fallback'
      },
    })
    if (!outcome)
      throw new Error(`The handler of ${request.url} did not answer.`)
    if (outcome !== 'fallback') return outcome.answer
  }
  return null
}

export async function routeDemo(
  page: Page,
  matcher: Matcher,
  handler: Handler,
): Promise<void> {
  if (!routes.has(page)) {
    routes.set(page, [])
    await page.exposeFunction(SIMULATION_HOOK, (request: SimulatedRequest) =>
      dispatch(page, request),
    )
  }
  routes.get(page)!.push({ matcher, handler })
}

/** Without `handler`, removes every handler of `matcher`. */
export function unrouteDemo(
  page: Page,
  matcher: Matcher,
  handler?: Handler,
): void {
  routes.set(
    page,
    (routes.get(page) ?? []).filter(
      (route) =>
        route.matcher !== matcher ||
        (handler !== undefined && route.handler !== handler),
    ),
  )
}

/**
 * Saves data in the demo before the page loads, as if the visitor had created it earlier.
 * Call it before `goto`, once per test: what is already saved is not replaced.
 */
export async function seedDemo<T>(
  page: Page,
  operation: (stores: DemoStores) => T,
): Promise<T> {
  const items = new Map<string, string>()
  const database = createDemoDatabase({
    storage: {
      getItem: (key) => items.get(key) ?? null,
      setItem: (key, value) => {
        items.set(key, value)
      },
    },
    now: Date.now,
  })
  const result = database.run(operation)
  await page.addInitScript(
    (entries) => {
      for (const [key, value] of entries) {
        if (window.localStorage.getItem(key) === null)
          window.localStorage.setItem(key, value)
      }
    },
    [...items],
  )
  return result
}
