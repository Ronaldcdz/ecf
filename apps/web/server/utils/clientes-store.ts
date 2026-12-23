// The one store the routes share while the dev server runs; they go away in T12 (ADR 0226).
// It starts from the seed, so every restart leaves the mock in a known state (ADR 0098).
import { SEED_CLIENTES } from '../../demo/clientes-seed'
import { createClientesStore } from '../../demo/clientes-store'

export const clientesStore = createClientesStore(SEED_CLIENTES)
