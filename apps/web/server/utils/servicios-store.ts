// The one store the routes share while the dev server runs; they go away in T12 (ADR 0226).
// It starts from the seed, so every restart leaves the mock in a known state (ADR 0131).
import { SEED_SERVICIOS } from '../../demo/servicios-seed'
import { createServiciosStore } from '../../demo/servicios-store'

export const serviciosStore = createServiciosStore(SEED_SERVICIOS)
