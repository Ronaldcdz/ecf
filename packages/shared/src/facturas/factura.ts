import { z } from 'zod'
import { DOCUMENT_TYPES } from '../clientes/cliente'
import {
  ITBIS_RATES,
  ITEM_TYPES,
  servicioInputSchema,
} from '../servicios/servicio'
import { isUnitOfMeasureCode } from '../servicios/tabla-iv'
import { invoiceStatusSchema } from './estado'
import { invoiceTotals, toCents, toHundredths } from './totales'

// The e-CF types of this story (ADR 0047): 31 = Factura de Crédito Fiscal, 32 = Factura de Consumo.
export const E_CF_TYPES = [
  { code: 31, label: '31 · Crédito fiscal' },
  { code: 32, label: '32 · Consumo' },
] as const
export type ECfTypeCode = (typeof E_CF_TYPES)[number]['code']

// Field 8 <TipoIngresos>, formato-e-cf-v1.0.pdf p. 7; 01 is the default (ADR 0054).
export const INCOME_TYPES = [
  { code: 1, label: '01 · Ingresos por operaciones (No financieros)' },
  { code: 2, label: '02 · Ingresos Financieros' },
  { code: 3, label: '03 · Ingresos Extraordinarios' },
  { code: 4, label: '04 · Ingresos por Arrendamientos' },
  { code: 5, label: '05 · Ingresos por Venta de Activo Depreciable' },
  { code: 6, label: '06 · Otros Ingresos' },
] as const
export type IncomeTypeCode = (typeof INCOME_TYPES)[number]['code']

// Field 9 <TipoPago>, p. 8 (ADR 0050).
export const PAYMENT_TYPES = [
  { code: 1, label: 'Contado' },
  { code: 2, label: 'Crédito' },
  { code: 3, label: 'Gratuito' },
] as const
export type PaymentTypeCode = (typeof PAYMENT_TYPES)[number]['code']

// Field 12 <FormaPago>, p. 8; one optional method for the whole amount (ADR 0050).
export const PAYMENT_METHODS = [
  { code: 1, label: 'Efectivo' },
  { code: 2, label: 'Cheque, transferencia o depósito' },
  { code: 3, label: 'Tarjeta de débito o crédito' },
  { code: 4, label: 'Venta a crédito' },
  { code: 5, label: 'Bonos o certificados de regalo' },
  { code: 6, label: 'Permuta' },
  { code: 7, label: 'Nota de crédito' },
  { code: 8, label: 'Otras formas de pago' },
] as const
export type PaymentMethodCode = (typeof PAYMENT_METHODS)[number]['code']

const PAYMENT_CREDIT = 2
const PAYMENT_FREE = 3
const METHOD_GIFT_CERTIFICATES = 5

// At most 100 lines on 31 and 32 (ADR 0143).
export const INVOICE_LINES_MAX = 100
// Highest price × quantity of one line (decision of T4): the same cap as the service price (ADR 0136).
// 100 lines at this cap, plus ITBIS, stay far below Number.MAX_SAFE_INTEGER in cents.
export const INVOICE_LINE_GROSS_MAX_CENTS = 99_999_999_999
// BigInt(100) instead of the literal 100n: Vite's dependency step targets es2019, where esbuild warns about literals.
const HUNDRED = BigInt(100)
// "≥ DOP$250,000.00": the e-CF 32 needs the buyer from this total (Formato pp. 11–12; ADR 0049).
const CONSUMO_BUYER_THRESHOLD_CENTS = 25_000_000

const MESSAGES = {
  type: 'Elige el tipo de comprobante.',
  issueDate: 'Elige la fecha de emisión.',
  issueDateFuture: 'La fecha no puede ser posterior a hoy.',
  incomeType: 'Elige el tipo de ingreso.',
  cliente: 'Elige el cliente.',
  clienteOverThreshold:
    'El total llega a RD$250,000.00: agrega un cliente con RNC o cédula.',
  paymentType: 'Elige el tipo de pago.',
  paymentFreeOn31: 'Una factura gratuita no puede ser de crédito fiscal (31).',
  paymentDueDate: 'Elige la fecha límite de pago.',
  paymentDueDateBeforeIssue:
    'La fecha límite de pago no puede ser anterior a la fecha de emisión.',
  paymentMethod: 'Elige una forma de pago válida.',
  giftCertificatesOn31:
    'Los bonos o certificados de regalo solo valen en facturas de consumo (32).',
  lines: 'Agrega al menos una línea.',
  linesMax: `La factura admite como máximo ${INVOICE_LINES_MAX} líneas.`,
  quantity: 'Escribe la cantidad.',
  quantityPositive: 'La cantidad debe ser mayor que 0.',
  decimals: 'Usa como máximo 2 decimales.',
  lineGrossMax: 'El monto de la línea no puede pasar de RD$999,999,999.99.',
  discount: 'Escribe el descuento.',
  discountPositive: 'El descuento debe ser mayor que 0.',
  discountPercentMax: 'El porcentaje no puede pasar de 100.',
  discountOverLine: 'El descuento no puede pasar del monto de la línea.',
} as const

/**
 * "Today" as a YYYY-MM-DD date in the Dominican Republic (America/Santo_Domingo, UTC−4; ADR 0141).
 * In UTC, after 8:00 p. m. it is already tomorrow, so the date must not come from toISOString().
 */
export function todayInSantoDomingo(now: Date = new Date()): string {
  // The en-CA format writes dates as YYYY-MM-DD.
  return new Intl.DateTimeFormat('en-CA', {
    timeZone: 'America/Santo_Domingo',
  }).format(now)
}

/**
 * At most 2 decimals, for values that are not capped beforehand (quantities, discounts).
 * toFixed(2) rounds to 2 decimals; a value with a real third decimal changes, one without it does not.
 */
function hasAtMostTwoDecimals(value: number): boolean {
  return Number(value.toFixed(2)) === value
}

const discountValue = (
  extra: (schema: z.ZodNumber) => z.ZodNumber = (s) => s,
) =>
  extra(
    z.number({ error: MESSAGES.discount }).gt(0, MESSAGES.discountPositive),
  ).refine(hasAtMostTwoDecimals, MESSAGES.decimals)

// One discount per line, in pesos or percent (ADR 0056); the percent has 3 whole digits and 2 decimals,
// greater than 0 (field 28 <SubDescuentoPorcentaje>, p. 41), and at most 100 so the amount is never below 0.
const discountSchema = z.discriminatedUnion('type', [
  z.object({ type: z.literal('amount'), value: discountValue() }),
  z.object({
    type: z.literal('percent'),
    value: discountValue((s) => s.max(100, MESSAGES.discountPercentMax)),
  }),
])

// A line keeps its own copy of the data (ADR 0048), with the same rules and messages as a service.
const lineSchema = servicioInputSchema
  .pick({ name: true, unitPrice: true, itbisRate: true, unitOfMeasure: true })
  .extend({
    // The catalog service the line came from, or null for a line typed by hand (ADR 0048).
    serviceId: z
      .uuid()
      .nullish()
      .transform((value) => value ?? null),
    // Field 9 <IndicadorBienoServicio> (p. 36): a typed line starts as "servicio" and can change (decision of T4).
    itemType: servicioInputSchema.shape.itemType.default('servicio'),
    // > 0 with up to 2 decimals (field 11, p. 36; ADR 0142).
    quantity: z
      .number({ error: MESSAGES.quantity })
      .gt(0, MESSAGES.quantityPositive)
      .refine(hasAtMostTwoDecimals, MESSAGES.decimals),
    discount: discountSchema.nullish().transform((value) => value ?? null),
    // Only a typed line can be saved in the catalog, when the invoice is emitted (ADR 0144).
    saveToCatalog: z.boolean().default(false),
  })
  .superRefine((line, ctx) => {
    // Compared as BigInt, so a huge quantity gives this message instead of an exception (T4).
    const grossHundredthCents =
      BigInt(toCents(line.unitPrice)) * BigInt(toHundredths(line.quantity))
    if (grossHundredthCents > BigInt(INVOICE_LINE_GROSS_MAX_CENTS) * HUNDRED) {
      ctx.addIssue({
        code: 'custom',
        path: ['quantity'],
        message: MESSAGES.lineGrossMax,
      })
      return
    }
    // The line amount must be ≥ 0 (Formato p. 44): a discount in pesos cannot pass price × quantity.
    if (
      line.discount?.type === 'amount' &&
      BigInt(toCents(line.discount.value)) * HUNDRED > grossHundredthCents
    ) {
      ctx.addIssue({
        code: 'custom',
        path: ['discount'],
        message: MESSAGES.discountOverLine,
      })
    }
  })
  .transform((line) => ({
    ...line,
    saveToCatalog: line.serviceId === null && line.saveToCatalog,
  }))

/** What the "Nueva factura" form sends to `POST /api/facturas`. */
const invoiceInputShape = {
  type: z.literal([31, 32], { error: MESSAGES.type }),
  // YYYY-MM-DD; today by default, editable, never in the future (ADRs 0140, 0141).
  issueDate: z.iso
    .date({ error: MESSAGES.issueDate })
    .refine((date) => date <= todayInSantoDomingo(), MESSAGES.issueDateFuture),
  incomeType: z.literal([1, 2, 3, 4, 5, 6], { error: MESSAGES.incomeType }),
  clienteId: z.uuid({ error: MESSAGES.cliente }).nullable(),
  paymentType: z.literal([1, 2, 3], { error: MESSAGES.paymentType }),
  paymentMethod: z
    .literal([1, 2, 3, 4, 5, 6, 7, 8], { error: MESSAGES.paymentMethod })
    .nullable(),
  paymentDueDate: z.iso.date({ error: MESSAGES.paymentDueDate }).nullable(),
  lines: z
    .array(lineSchema)
    .min(1, MESSAGES.lines)
    .max(INVOICE_LINES_MAX, MESSAGES.linesMax),
}

// The header fields the header rules read; `when` below checks them before those rules run.
const headerFieldsSchema = z.object(invoiceInputShape).pick({
  type: true,
  issueDate: true,
  clienteId: true,
  paymentType: true,
  paymentMethod: true,
  paymentDueDate: true,
})

export const invoiceInputSchema = z
  .object(invoiceInputShape)
  // Rules between header fields. They run as soon as the fields they read are valid, even while a line is
  // still wrong, so the form shows every error at once (S3). By default Zod skips an object's refinements
  // when a field inside it failed.
  .superRefine(
    (invoice, ctx) => {
      const is31 = invoice.type === 31
      if (is31 && invoice.clienteId === null) {
        ctx.addIssue({
          code: 'custom',
          path: ['clienteId'],
          message: MESSAGES.cliente,
        })
      }
      // "Las facturas por entrega gratuita (código 3), no son válidas para crédito fiscal" (field 9, p. 8).
      if (is31 && invoice.paymentType === PAYMENT_FREE) {
        ctx.addIssue({
          code: 'custom',
          path: ['paymentType'],
          message: MESSAGES.paymentFreeOn31,
        })
      }
      // Field 10 <FechaLimitePago>: only on credit, and "≥ Fecha de emisión" (p. 8).
      if (invoice.paymentType === PAYMENT_CREDIT) {
        if (invoice.paymentDueDate === null) {
          ctx.addIssue({
            code: 'custom',
            path: ['paymentDueDate'],
            message: MESSAGES.paymentDueDate,
          })
        } else if (invoice.paymentDueDate < invoice.issueDate) {
          ctx.addIssue({
            code: 'custom',
            path: ['paymentDueDate'],
            message: MESSAGES.paymentDueDateBeforeIssue,
          })
        }
      }
      // "Si la forma de pago corresponde al tipo 5 el e-CF debe ser tipo 32" (field 12, p. 8).
      if (is31 && invoice.paymentMethod === METHOD_GIFT_CERTIFICATES) {
        ctx.addIssue({
          code: 'custom',
          path: ['paymentMethod'],
          message: MESSAGES.giftCertificatesOn31,
        })
      }
    },
    { when: (payload) => headerFieldsSchema.safeParse(payload.value).success },
  )
  // The buyer rule of an e-CF 32 needs the total, so it waits until the lines are valid (Zod's default).
  .superRefine((invoice, ctx) => {
    const is31 = invoice.type === 31
    if (!is31 && invoice.clienteId === null) {
      const { totalCents } = invoiceTotals(invoice.lines)
      if (totalCents >= CONSUMO_BUYER_THRESHOLD_CENTS) {
        ctx.addIssue({
          code: 'custom',
          path: ['clienteId'],
          message: MESSAGES.clienteOverThreshold,
        })
      }
    }
  })
  // A field hidden for the chosen options is not sent (ADR 0052): the due date exists only on credit.
  .transform((invoice) => ({
    ...invoice,
    paymentDueDate:
      invoice.paymentType === PAYMENT_CREDIT ? invoice.paymentDueDate : null,
  }))

export type InvoiceInput = z.input<typeof invoiceInputSchema>
export type InvoiceData = z.output<typeof invoiceInputSchema>
export type InvoiceLineData = InvoiceData['lines'][number]

/**
 * The e-NCF: "E", the e-CF type and a sequence of 10 digits, 13 positions in all
 * (informe-tecnico-e-cf-v1.0.pdf §7; ADR 0055).
 */
export function formatEncf(type: ECfTypeCode, sequence: number): string {
  return `E${type}${String(sequence).padStart(10, '0')}`
}

const pesos = z.number().min(0)
const byTaxedRate = z.object({ 1: pesos, 2: pesos, 3: pesos })

/** A line of an emitted invoice: the data as typed plus its amounts in pesos (Formato pp. 40, 44). */
const emittedLineSchema = z.object({
  serviceId: z.uuid().nullable(),
  name: z.string().min(1),
  itemType: z.enum(ITEM_TYPES),
  /** Tabla IV code copied from the service, or null (ADRs 0124, 0210). */
  unitOfMeasure: z.number().refine(isUnitOfMeasureCode).nullable(),
  unitPrice: pesos,
  quantity: z.number().gt(0),
  itbisRate: z.literal(ITBIS_RATES.map((rate) => rate.code)),
  discount: discountSchema.nullable(),
  /** <DescuentoMonto>. */
  discountAmount: pesos,
  /** <MontoItem>. */
  amount: pesos,
})

/**
 * An emitted invoice, as `POST /api/facturas` and `GET /api/facturas/:id` answer it. Amounts are pesos:
 * the API computes them in cents (ADR 0139) and converts them when it answers. The buyer is a copy taken
 * when the invoice was emitted, so editing the client later does not change the e-CF (same idea as ADR 0048).
 */
export const invoiceSchema = z
  .object({
    id: z.uuid(),
    encf: z.string().regex(/^E3[12]\d{10}$/),
    type: z.literal([31, 32]),
    issueDate: z.iso.date(),
    incomeType: z.literal([1, 2, 3, 4, 5, 6]),
    buyer: z
      .object({
        id: z.uuid(),
        documentType: z.enum(DOCUMENT_TYPES),
        documentNumber: z.string(),
        businessName: z.string(),
      })
      .nullable(),
    paymentType: z.literal([1, 2, 3]),
    paymentMethod: z.literal([1, 2, 3, 4, 5, 6, 7, 8]).nullable(),
    paymentDueDate: z.iso.date().nullable(),
    /** <FechaVencimientoSecuencia>: required on 31, not allowed on 32 (Formato p. 5; ADR 0055). */
    sequenceExpiresOn: z.iso.date().nullable(),
    /**
     * `status`, `messages` and `sequenceUsed`: what the DGII answered. A new invoice is "en proceso" (ADR 0172).
     */
    ...invoiceStatusSchema.shape,
    lines: z.array(emittedLineSchema).min(1).max(INVOICE_LINES_MAX),
    totals: z.object({
      taxedByRate: byTaxedRate,
      exempt: pesos,
      taxedTotal: pesos,
      itbisByRate: byTaxedRate,
      itbisTotal: pesos,
      total: pesos,
    }),
  })
  .superRefine((invoice, ctx) => {
    if (!invoice.encf.startsWith(`E${invoice.type}`)) {
      ctx.addIssue({
        code: 'custom',
        path: ['encf'],
        message: 'The e-NCF does not match the e-CF type.',
      })
    }
    if ((invoice.type === 31) !== (invoice.sequenceExpiresOn !== null)) {
      ctx.addIssue({
        code: 'custom',
        path: ['sequenceExpiresOn'],
        message: 'The sequence expiry is required on 31 and not allowed on 32.',
      })
    }
  })

export type Invoice = z.output<typeof invoiceSchema>
export type InvoiceLine = Invoice['lines'][number]
