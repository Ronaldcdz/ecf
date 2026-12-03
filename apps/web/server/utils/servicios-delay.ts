// Simulated server delay, so the list shows its skeleton and the form its loading state.
// Same 600 ms as the clientes and login routes (S13, ADR 0131). It lives only in the mock
// routes and disappears when the real API is connected.
export const SERVICIOS_DELAY_MS = 600

export function simulateServiciosDelay(): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, SERVICIOS_DELAY_MS))
}
