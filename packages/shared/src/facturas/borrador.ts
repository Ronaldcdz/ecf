import { z } from 'zod'
import { ITEM_TYPES } from '../servicios/servicio'
import { isUnitOfMeasureCode } from '../servicios/tabla-iv'
import { INVOICE_LINES_MAX } from './factura'

// The "Nueva factura" draft as the browser keeps it in `localStorage` (S12; ADRs 0147, 0150). It stores the
// form as the user left it: the client id (reloaded when the draft is restored) and each line as typed text,
// so restoring shows exactly what was written. A value read back from the browser is checked with this
// schema; one that does not match counts as no draft.
export const invoiceDraftSchema = z.object({
  /** When it was saved, shown in the "Tienes una factura sin emitir" modal (ADR 0150). */
  savedAt: z.iso.datetime(),
  header: z.object({
    type: z.literal([31, 32]),
    issueDate: z.iso.date(),
    incomeType: z.literal([1, 2, 3, 4, 5, 6]),
    clienteId: z.string().nullable(),
    paymentType: z.literal([1, 2, 3]),
    paymentMethod: z.literal([1, 2, 3, 4, 5, 6, 7, 8]).nullable(),
    paymentDueDate: z.iso.date().nullable(),
  }),
  lines: z
    .array(
      z.object({
        key: z.string(),
        serviceId: z.string().nullable(),
        name: z.string(),
        itemType: z.enum(ITEM_TYPES),
        // Drafts saved before ADR 0210 have no unit; a code outside Tabla IV also loads as none.
        unitOfMeasure: z
          .number()
          .refine(isUnitOfMeasureCode)
          .nullable()
          .catch(null),
        quantityText: z.string(),
        priceText: z.string(),
        // A line with no rate chosen yet is saved without it (JSON drops undefined).
        itbisRate: z.literal([1, 2, 3, 4]).optional(),
        discountType: z.enum(['percent', 'amount']),
        discountText: z.string(),
        saveToCatalog: z.boolean(),
      }),
    )
    .max(INVOICE_LINES_MAX),
  discountsOn: z.boolean(),
})

export type InvoiceDraftData = z.infer<typeof invoiceDraftSchema>
