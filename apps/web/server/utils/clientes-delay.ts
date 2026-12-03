// Simulated server delay, so the list shows its skeleton (ADR 0106) and the form its
// loading state. Same 600 ms as the login route (ADR 0078). It lives only in the mock
// routes and disappears when the real API is connected.
export const CLIENTES_DELAY_MS = 600

export function simulateClientesDelay(): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, CLIENTES_DELAY_MS))
}
