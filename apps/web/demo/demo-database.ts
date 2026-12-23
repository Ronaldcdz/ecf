// Where the demo's data lives: one snapshot in the visitor's localStorage (ADR 0225). Every
// operation reads it first, so two tabs do not overwrite each other, and saves it only when
// the operation changed something. It starts again from the sample data 7 days after it was
// created, or when what is saved cannot be read (ADR 0227).
import {
  DEMO_SNAPSHOT_VERSION,
  demoSnapshotSchema,
  todayInSantoDomingo,
} from '@ecf/shared'
import type { DemoSnapshot } from '@ecf/shared'
import { SEED_CLIENTES } from './clientes-seed'
import { createClientesStore } from './clientes-store'
import type { ClientesStore } from './clientes-store'
import { facturasSeed } from './facturas-seed'
import { createFacturasStore } from './facturas-store'
import type { FacturasStore } from './facturas-store'
import { SEED_SERVICIOS } from './servicios-seed'
import { createServiciosStore } from './servicios-store'
import type { ServiciosStore } from './servicios-store'

export const DEMO_STORAGE_KEY = 'ecf:demo:v1'
export const DEMO_LIFETIME_MS = 7 * 24 * 60 * 60 * 1000

export type DemoStorage = Pick<Storage, 'getItem' | 'setItem'>

export interface DemoStores {
  clientes: ClientesStore
  servicios: ServiciosStore
  facturas: FacturasStore
}

export interface DemoDatabase {
  run<T>(operation: (stores: DemoStores) => T): T
}

export interface DemoDatabaseDeps {
  storage: DemoStorage
  /** Milliseconds since 1970. */
  now: () => number
}

function sampleStores(now: () => number): DemoStores {
  const today = todayInSantoDomingo(new Date(now()))
  const clientes = createClientesStore(SEED_CLIENTES)
  const servicios = createServiciosStore(SEED_SERVICIOS)
  const facturas = createFacturasStore({
    clientes,
    servicios,
    sequenceAuthorizedOn: today,
    seed: facturasSeed(today),
    now,
  })
  return { clientes, servicios, facturas }
}

function restoredStores(saved: DemoSnapshot, now: () => number): DemoStores {
  const clientes = createClientesStore(saved.clientes)
  const servicios = createServiciosStore(saved.servicios)
  const { sequenceAuthorizedOn, ...state } = saved.facturas
  const facturas = createFacturasStore({
    clientes,
    servicios,
    sequenceAuthorizedOn,
    saved: state,
    now,
  })
  return { clientes, servicios, facturas }
}

function serialize(createdAt: number, stores: DemoStores): string {
  const snapshot: DemoSnapshot = {
    version: DEMO_SNAPSHOT_VERSION,
    createdAt,
    clientes: stores.clientes.list().body,
    servicios: stores.servicios.list().body,
    facturas: stores.facturas.exportState(),
  }
  return JSON.stringify(snapshot)
}

/** The snapshot in the text, or null when there is none that can be used. */
function parse(text: string | null): DemoSnapshot | null {
  if (text === null) return null
  let value: unknown
  try {
    value = JSON.parse(text)
  } catch {
    return null
  }
  const snapshot = demoSnapshotSchema.safeParse(value)
  return snapshot.success ? snapshot.data : null
}

export function createDemoDatabase({
  storage,
  now,
}: DemoDatabaseDeps): DemoDatabase {
  // The last text written. It takes over when the storage throws (blocked or full), so the demo
  // keeps working for as long as the page is open.
  let memory: string | null = null
  let unsaved = false

  function read(): string | null {
    if (unsaved) return memory
    try {
      return storage.getItem(DEMO_STORAGE_KEY)
    } catch {
      return memory
    }
  }

  function write(text: string): void {
    memory = text
    try {
      storage.setItem(DEMO_STORAGE_KEY, text)
      unsaved = false
    } catch {
      unsaved = true
    }
  }

  return {
    run(operation) {
      const found = parse(read())
      const saved =
        found && now() - found.createdAt < DEMO_LIFETIME_MS ? found : null
      // In the future when the clock was ahead and then corrected: the 7 days count from now.
      const createdAt = Math.min(saved?.createdAt ?? now(), now())
      const stores = saved ? restoredStores(saved, now) : sampleStores(now)
      // Null for new sample data, so it is saved even when the operation only reads. With the date as it was
      // saved, not the corrected one, so that a correction also counts as a change and is saved.
      const before = saved ? serialize(saved.createdAt, stores) : null

      const result = operation(stores)

      const after = serialize(createdAt, stores)
      if (after !== before) write(after)
      return result
    },
  }
}
