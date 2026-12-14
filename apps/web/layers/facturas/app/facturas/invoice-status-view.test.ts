/**
 * What the detail shows about the estado (odd/tasks/estado-de-cada-e-cf.md S2, S7, S9, S10; ADRs 0187,
 * 0189, 0193). The texts are the ones of the approved design.
 */
import { describe, expect, it } from 'vitest'
import { emittedInvoice } from './fixtures'
import { invoiceStatusAlert } from './invoice-status-view'

const ENCF = emittedInvoice().encf
const messages = [{ code: 1, value: 'Mensaje de ejemplo' }]

describe('invoiceStatusAlert', () => {
  it.each(['idle', 'polling'] as const)(
    'shows a spinner and no button while the estado is being asked (%s)',
    (phase) => {
      expect(invoiceStatusAlert(emittedInvoice(), phase)).toEqual({
        color: 'info',
        icon: 'i-lucide-loader-circle',
        spinning: true,
        title: 'En proceso.',
        description: 'La DGII todavía no ha respondido. Consultando el estado…',
        messages: [],
        canRetry: false,
        retrying: false,
      })
    },
  )

  it('offers "Consultar de nuevo" once the tries ran out', () => {
    expect(invoiceStatusAlert(emittedInvoice(), 'stopped')).toEqual({
      color: 'info',
      icon: 'i-lucide-clock',
      spinning: false,
      title: 'En proceso.',
      description:
        'La DGII todavía no ha respondido. Vuelve a consultar en un momento.',
      messages: [],
      canRetry: true,
      retrying: false,
    })
  })

  // The button stays, so whoever uses the keyboard does not lose their place (ADR 0197).
  it('keeps the button, busy, while "Consultar de nuevo" is asking', () => {
    expect(invoiceStatusAlert(emittedInvoice(), 'retrying')).toMatchObject({
      spinning: true,
      description: 'La DGII todavía no ha respondido. Consultando el estado…',
      canRetry: true,
      retrying: true,
    })
  })

  it.each([
    [
      'aceptado',
      'success',
      'i-lucide-circle-check',
      'Comprobante aceptado.',
      `La DGII aceptó el comprobante ${ENCF}.`,
    ],
    [
      'aceptado-condicional',
      'warning',
      'i-lucide-triangle-alert',
      'Aceptado condicional.',
      `La DGII aceptó el comprobante ${ENCF} con observaciones.`,
    ],
  ] as const)(
    'shows %s without the DGII messages (S10)',
    (status, color, icon, title, description) => {
      const invoice = emittedInvoice({ status, messages })

      expect(invoiceStatusAlert(invoice, 'idle')).toEqual({
        color,
        icon,
        spinning: false,
        title,
        description,
        messages: [],
        canRetry: false,
        retrying: false,
      })
    },
  )

  it('shows why a rejected e-CF was rejected, one line per message (S2)', () => {
    const invoice = emittedInvoice({ status: 'rechazado', messages })

    expect(invoiceStatusAlert(invoice, 'idle')).toEqual({
      color: 'error',
      icon: 'i-lucide-circle-x',
      spinning: false,
      title: 'Comprobante rechazado.',
      description: `La DGII rechazó el comprobante ${ENCF} por estos motivos:`,
      messages: ['Código 1: Mensaje de ejemplo'],
      canRetry: false,
      retrying: false,
    })
  })

  it('does not announce a list when a rejection has no messages', () => {
    const invoice = emittedInvoice({ status: 'rechazado' })

    expect(invoiceStatusAlert(invoice, 'idle').description).toBe(
      `La DGII rechazó el comprobante ${ENCF}.`,
    )
  })
})
