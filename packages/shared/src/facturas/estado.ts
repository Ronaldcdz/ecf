import { z } from 'zod'

/**
 * The estado of an emitted e-CF: "e-CF aceptado", "e-CF aceptado condicional", "e-CF rechazado" or
 * "e-CF en proceso" (informe-tecnico-e-cf-v1.0.pdf p. 16; ADR 0161). `code` is what the API and the URL
 * carry (ADR 0165); `label` is the visible text, without the "e-CF" prefix (ADR 0176).
 */
export const INVOICE_STATUSES = [
  { code: 'aceptado', dgiiName: 'e-CF aceptado', label: 'Aceptado' },
  {
    code: 'aceptado-condicional',
    dgiiName: 'e-CF aceptado condicional',
    label: 'Aceptado condicional',
  },
  { code: 'rechazado', dgiiName: 'e-CF rechazado', label: 'Rechazado' },
  { code: 'en-proceso', dgiiName: 'e-CF en proceso', label: 'En proceso' },
] as const
export type InvoiceStatus = (typeof INVOICE_STATUSES)[number]['code']

export const INVOICE_STATUS_CODES = INVOICE_STATUSES.map(
  (status) => status.code,
) as [InvoiceStatus, ...InvoiceStatus[]]

/** One entry of the DGII `mensajes`: `codigo` and `valor` (ADRs 0182, 0194). */
const dgiiMessageSchema = z.object({
  code: z.number().int(),
  value: z.string(),
})

/**
 * What the DGII answered about an e-CF, and the answer of `GET /api/facturas/:id/estado` (ADR 0190).
 * Source: "Consulta de resultado e-CF", descripcion-tecnica-servicios-dgii.pdf pp. 22-25. The names are
 * English (ADR 0194): `status` is `estado`, `messages` is `mensajes`, `sequenceUsed` is `secuenciaUtilizada`.
 */
export const invoiceStatusSchema = z.object({
  status: z.enum(INVOICE_STATUS_CODES),
  /** The reason of the estado; the screen shows them only for "rechazado" (ADR 0187). */
  messages: z.array(dgiiMessageSchema),
  /** True when the e-NCF cannot be used again (pp. 24-25); kept but not shown (ADR 0186). */
  sequenceUsed: z.boolean(),
})

export type DgiiMessage = z.output<typeof dgiiMessageSchema>
export type InvoiceStatusAnswer = z.output<typeof invoiceStatusSchema>
