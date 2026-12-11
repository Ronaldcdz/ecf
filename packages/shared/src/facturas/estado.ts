/**
 * The estado of an emitted e-CF: "e-CF aceptado", "e-CF aceptado condicional", "e-CF rechazado" or
 * "e-CF en proceso" (informe-tecnico-e-cf-v1.0.pdf p. 15; ADR 0161). `code` is what the API and the URL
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
