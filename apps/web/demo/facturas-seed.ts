import type { DgiiMessage, InvoiceInput, InvoiceStatus } from '@ecf/shared'
import { SEED_CLIENTES } from './clientes-seed'

/** One sample invoice: what "Nueva factura" would send, plus the estado the DGII gave it. */
export interface FacturaSeed {
  /** Fixed, so a link to a sample invoice still works after the sample data starts again (ADR 0215). */
  id: string
  input: InvoiceInput
  status: InvoiceStatus
  /** The DGII's reasons; none by default. */
  messages?: DgiiMessage[]
}

// Same pattern as the sample clients: 1 for the first row, 25 for the last one.
function sampleId(n: number): string {
  return `00000000-0000-4000-8000-${String(n).padStart(12, '0')}`
}

/** The YYYY-MM-DD date `days` days before `date`. Computed in UTC, so no time zone shifts the day. */
export function daysBefore(date: string, days: number): string {
  const day = new Date(`${date}T00:00:00Z`)
  day.setUTCDate(day.getUTCDate() - days)
  return day.toISOString().slice(0, 10)
}

// Typed lines (no catalog id): enough variety for different totals, all below the RD$250,000
// that would make an e-CF 32 need a buyer.
const LINES = {
  soporte: { name: 'Soporte técnico por hora', unitPrice: 4000, itbisRate: 1 },
  mantenimiento: {
    name: 'Mantenimiento de equipos',
    unitPrice: 6500,
    itbisRate: 1,
  },
  capacitacion: {
    name: 'Capacitación de personal',
    unitPrice: 12000,
    itbisRate: 1,
  },
  consultoria: { name: 'Consultoría contable', unitPrice: 3500, itbisRate: 4 },
  impresion: { name: 'Impresión de volantes', unitPrice: 15, itbisRate: 2 },
} as const

type LineKey = keyof typeof LINES

// [days before today, e-CF type, client (index in SEED_CLIENTES) or null, estado, line, quantity].
// The position in this list is the invoice's id: add new rows at the end.
// The days spread from today to a year ago, so every date shortcut finds invoices (S7):
// today, this week, this month and, whatever the day, the previous month.
// The newest invoices are still "en proceso"; older ones already have the DGII's answer (ADR 0172).
type Row = [number, 31 | 32, number | null, InvoiceStatus, LineKey, number]
const ROWS: readonly Row[] = [
  [0, 31, 0, 'en-proceso', 'soporte', 2],
  [0, 32, null, 'en-proceso', 'impresion', 500],
  [1, 32, 4, 'en-proceso', 'consultoria', 1],
  [2, 31, 1, 'aceptado', 'mantenimiento', 1],
  [3, 31, 2, 'rechazado', 'capacitacion', 1],
  [5, 32, null, 'aceptado', 'soporte', 1],
  [8, 31, 3, 'aceptado-condicional', 'mantenimiento', 3],
  [12, 31, 0, 'aceptado', 'capacitacion', 2],
  [15, 32, 5, 'aceptado', 'impresion', 1000],
  [20, 31, 6, 'aceptado', 'soporte', 4],
  [25, 32, null, 'rechazado', 'consultoria', 2],
  [30, 31, 1, 'aceptado', 'mantenimiento', 2],
  [35, 31, 7, 'aceptado', 'soporte', 1.5],
  [40, 32, 8, 'aceptado-condicional', 'impresion', 250],
  [45, 31, 2, 'aceptado', 'capacitacion', 1],
  [50, 31, 9, 'aceptado', 'consultoria', 3],
  [60, 32, null, 'aceptado', 'soporte', 2],
  [75, 31, 0, 'rechazado', 'mantenimiento', 1],
  [90, 31, 3, 'aceptado', 'capacitacion', 3],
  [120, 32, 4, 'aceptado', 'consultoria', 1],
  [150, 31, 6, 'aceptado', 'soporte', 8],
  [180, 31, 1, 'aceptado-condicional', 'mantenimiento', 2],
  [240, 32, null, 'aceptado', 'impresion', 2000],
  [300, 31, 7, 'aceptado', 'capacitacion', 1],
  [360, 31, 9, 'aceptado', 'soporte', 5],
]

// Invented sample data: the DGII document shows the shape of a message, not a list of codes (ADR 0182).
const SAMPLE_MESSAGES: Partial<Record<InvoiceStatus, readonly DgiiMessage[]>> =
  {
    rechazado: [
      {
        code: 1,
        value: 'Mensaje de ejemplo: la fecha de emisión no es válida.',
      },
      {
        code: 2,
        value: 'Mensaje de ejemplo: los totales no coinciden con las líneas.',
      },
    ],
    'aceptado-condicional': [
      {
        code: 3,
        value: 'Mensaje de ejemplo: revise la descripción de las líneas.',
      },
    ],
  }

/**
 * The 25 sample invoices the mock starts with, dated relative to `today` (S14; ADR 0173).
 * Both types, the four DGII estados and several clients, so every filter has something to find.
 * All data is invented; the clients are the mock's sample clients.
 */
export function facturasSeed(today: string): FacturaSeed[] {
  return ROWS.map(([days, type, cliente, status, lineKey, quantity], i) => ({
    id: sampleId(i + 1),
    input: {
      type,
      issueDate: daysBefore(today, days),
      incomeType: 1,
      clienteId: cliente === null ? null : SEED_CLIENTES[cliente]!.id,
      paymentType: 1,
      paymentMethod: 1,
      paymentDueDate: null,
      lines: [
        {
          serviceId: null,
          itemType: 'servicio',
          unitOfMeasure: null,
          quantity,
          discount: null,
          saveToCatalog: false,
          ...LINES[lineKey],
        },
      ],
    },
    status,
    messages: structuredClone([...(SAMPLE_MESSAGES[status] ?? [])]),
  }))
}
