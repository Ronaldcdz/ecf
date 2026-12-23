// The E2E tests' way into the demo: there is no request for Playwright to intercept, so in
// development the fetcher first asks a function that a test can put on `window`.
export const SIMULATION_HOOK = '__ecfDemoSimulate'

export interface SimulatedRequest {
  method: 'GET' | 'POST' | 'PUT'
  /** Path and query string, as a real request would have them. */
  url: string
}

/** The answer a test gives instead of the demo's, or null to let the demo answer. */
export type Simulation = { status: number; json: unknown } | null

export type SimulationHook = (request: SimulatedRequest) => Promise<Simulation>
