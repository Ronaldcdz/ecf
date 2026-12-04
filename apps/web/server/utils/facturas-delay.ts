// Simulated server delay, so "Emitir" shows its loading state. Same 600 ms as the clientes and servicios
// routes (S14). It lives only in the mock routes and disappears when the real API is connected.
export const FACTURAS_DELAY_MS = 600

export function simulateFacturasDelay(): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, FACTURAS_DELAY_MS))
}
