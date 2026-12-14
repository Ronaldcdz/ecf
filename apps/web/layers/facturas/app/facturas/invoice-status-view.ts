// The alert of the detail about the estado of an e-CF (S9, S10; ADRs 0187, 0189, 0193): one per estado,
// with the texts of the approved design.
import type { Invoice, InvoiceStatus } from '@ecf/shared'
import type { PollingPhase } from './create-status-polling'
import { statusBadge } from './invoice-list-view'

export interface InvoiceStatusAlert {
  color: ReturnType<typeof statusBadge>['color']
  icon: string
  spinning: boolean
  title: string
  description: string
  /** The DGII's reasons, only for a rejected e-CF (ADR 0187). */
  messages: string[]
  canRetry: boolean
  /** "Consultar de nuevo" is asking: its button stays, busy (ADR 0197). */
  retrying: boolean
}

const ANSWERED = {
  aceptado: {
    icon: 'i-lucide-circle-check',
    title: 'Comprobante aceptado.',
    description: (encf: string) => `La DGII aceptó el comprobante ${encf}.`,
  },
  'aceptado-condicional': {
    icon: 'i-lucide-triangle-alert',
    title: 'Aceptado condicional.',
    description: (encf: string) =>
      `La DGII aceptó el comprobante ${encf} con observaciones.`,
  },
  rechazado: {
    icon: 'i-lucide-circle-x',
    title: 'Comprobante rechazado.',
    description: (encf: string) => `La DGII rechazó el comprobante ${encf}.`,
  },
} satisfies Record<Exclude<InvoiceStatus, 'en-proceso'>, unknown>

export function invoiceStatusAlert(
  invoice: Pick<Invoice, 'status' | 'encf' | 'messages'>,
  phase: PollingPhase,
): InvoiceStatusAlert {
  const { status, encf } = invoice
  const { color } = statusBadge(status)

  if (status === 'en-proceso') {
    // 'idle' only lasts until the first query starts, so it looks like 'polling'.
    const stopped = phase === 'stopped'
    const retrying = phase === 'retrying'
    return {
      color,
      icon: stopped ? 'i-lucide-clock' : 'i-lucide-loader-circle',
      spinning: !stopped,
      title: 'En proceso.',
      description: stopped
        ? 'La DGII todavía no ha respondido. Vuelve a consultar en un momento.'
        : 'La DGII todavía no ha respondido. Consultando el estado…',
      messages: [],
      canRetry: stopped || retrying,
      retrying,
    }
  }

  const messages =
    status === 'rechazado'
      ? invoice.messages.map(({ code, value }) => `Código ${code}: ${value}`)
      : []
  const { icon, title, description } = ANSWERED[status]
  return {
    color,
    icon,
    spinning: false,
    title,
    description: messages.length
      ? `La DGII rechazó el comprobante ${encf} por estos motivos:`
      : description(encf),
    messages,
    canRetry: false,
    retrying: false,
  }
}
