// What the services list shows, as pure functions (S12, S14, ADRs 0130, 0133, 0134).
// The texts come from the approved design (T2, canvas v108). Vitest tests this file without
// a browser; the page and its components only display what these functions answer.
import { itbisRateOf } from '@ecf/shared'
import type { ItbisRateCode, ItemType, Servicio } from '@ecf/shared'

// Lower case and without accents, so "diseno" finds "Diseño" and "CONSULTORIA" finds "Consultoría".
function normalize(text: string): string {
  return text
    .normalize('NFD')
    .replace(/\p{Diacritic}/gu, '')
    .toLowerCase()
    .trim()
}

/**
 * The services whose name or description contain every word of the search, in any order
 * (ADR 0130). The search runs in the browser; the order of the list is kept and the list it
 * receives is not changed.
 */
export function filterServicios(
  servicios: readonly Servicio[],
  search: string,
): Servicio[] {
  const query = normalize(search)
  if (query === '') return [...servicios]

  const words = query.split(/\s+/)
  return servicios.filter((servicio) => {
    // Name and description searched as one text, so "logotipo propuestas" finds a service
    // whose name has one word and whose description has the other.
    const text = normalize(`${servicio.name} ${servicio.description ?? ''}`)
    return words.every((word) => text.includes(word))
  })
}

export function hasActiveSearch(search: string): boolean {
  return search.trim() !== ''
}

/** "20 servicios", or "2 de 20 servicios" when the search hides some (design T2). */
export function listCountText(shown: number, total: number): string {
  const noun = total === 1 ? 'servicio' : 'servicios'
  return shown === total ? `${total} ${noun}` : `${shown} de ${total} ${noun}`
}

// Amounts as the design writes them: RD$, comma for thousands, always 2 decimals.
const AMOUNT = new Intl.NumberFormat('en-US', {
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
})

/** The price without ITBIS, for example "RD$4,000.00" (ADR 0133). */
export function priceText(unitPrice: number): string {
  return `RD$${AMOUNT.format(unitPrice)}`
}

export function itemTypeLabel(itemType: ItemType): string {
  return itemType === 'bien' ? 'Bien' : 'Servicio'
}

/** The rate from its DGII code: "18 %", "16 %", "0 %" or "Exento" (ADR 0123). */
export function rateLabel(code: ItbisRateCode): string {
  return itbisRateOf(code).label
}

/** The gray second line under the name, or "—" when there is no description (ADR 0134). */
export function descriptionText(description: string | null): string {
  return description ?? '—'
}
