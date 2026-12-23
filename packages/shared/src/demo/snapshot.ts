import { z } from 'zod'
import { clientesSchema } from '../clientes/cliente'
import { invoiceSchema } from '../facturas/factura'
import { serviciosSchema } from '../servicios/servicio'

/** Changing the shape means a new number: data saved with another one starts again (ADR 0227). */
export const DEMO_SNAPSHOT_VERSION = 1

const sequence = z.number().int().min(0)

/** Everything the demo saves in the visitor's browser (ADR 0225). */
export const demoSnapshotSchema = z.object({
  version: z.literal(DEMO_SNAPSHOT_VERSION),
  /** Milliseconds since 1970, when the sample data was created. */
  createdAt: z.number().int(),
  clientes: clientesSchema,
  servicios: serviciosSchema,
  facturas: z.object({
    /** In the order they were emitted. */
    invoices: z.array(
      z.object({ invoice: invoiceSchema, emittedAt: z.number() }),
    ),
    /** The last e-NCF number used of each e-CF type. */
    lastSequence: z.object({ 31: sequence, 32: sequence }),
    /** The day the DGII authorized the e-NCF range. */
    sequenceAuthorizedOn: z.iso.date(),
  }),
})

export type DemoSnapshot = z.output<typeof demoSnapshotSchema>
