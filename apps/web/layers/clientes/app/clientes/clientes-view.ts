// What the list page shows, as pure functions (S7, S14, ADR 0088, 0089, 0099, 0103).
// The texts come from the approved design (T2, canvas v105). Vitest tests this file without
// a browser; the page and its components only display what these functions answer.
import { PROVINCES } from '@ecf/shared'
import type { Cliente, DocumentType } from '@ecf/shared'
import { digitsOf, formatDocument } from './document-mask'

/** The value of the provincia filter that means "no filter" ("Todas las provincias"). */
export const ALL_PROVINCES = 'all'

export interface ClientesFilters {
  search: string
  province: string
}

// Lower case and without accents, so "jose" finds "José" and "CLINICA" finds "Clínica".
function normalize(text: string): string {
  return text
    .normalize('NFD')
    .replace(/\p{Diacritic}/gu, '')
    .toLowerCase()
    .trim()
}

// A search made only of digits, dashes and spaces ("1-30-91", "031 0458") is a piece of a
// document. Anything with letters is text, so a number inside it never matches a document.
const LOOKS_LIKE_DOCUMENT = /^[\d\s-]+$/

// Every word of the search must appear in the text, in any order: "jose pena" finds
// "José Manuel Peña", as it would for a person looking for a client by name.
function containsAllWords(text: string, words: readonly string[]): boolean {
  const haystack = normalize(text)
  return words.every((word) => haystack.includes(word))
}

function matchesSearch(cliente: Cliente, search: string): boolean {
  const query = normalize(search)
  if (query === '') return true

  const words = query.split(/\s+/)
  if (containsAllWords(cliente.businessName, words)) return true
  if (cliente.email !== null && containsAllWords(cliente.email, words))
    return true

  if (LOOKS_LIKE_DOCUMENT.test(query)) {
    const digits = digitsOf(query)
    if (digits !== '' && cliente.documentNumber.includes(digits)) return true
  }
  return false
}

/**
 * The clients that match the search (razón social, document or email) and the provincia
 * filter. The provincia is a filter, not part of the text search (ADR 0089). The order of
 * the list is kept and the list it receives is not changed.
 */
export function filterClientes(
  clientes: readonly Cliente[],
  { search, province }: ClientesFilters,
): Cliente[] {
  return clientes.filter(
    (cliente) =>
      matchesSearch(cliente, search) &&
      (province === ALL_PROVINCES || cliente.province === province),
  )
}

export function hasActiveFilters({
  search,
  province,
}: ClientesFilters): boolean {
  return search.trim() !== '' || province !== ALL_PROVINCES
}

/** "20 clientes", or "2 de 20 clientes" when a filter hides some (design T2). */
export function listCountText(shown: number, total: number): string {
  const noun = total === 1 ? 'cliente' : 'clientes'
  return shown === total ? `${total} ${noun}` : `${shown} de ${total} ${noun}`
}

/** The document as the list shows it: with dashes, like the mask (S11, S14). */
export function documentText(cliente: Cliente): string {
  return formatDocument(cliente.documentType, cliente.documentNumber)
}

export function documentTypeLabel(type: DocumentType): string {
  return type === 'rnc' ? 'RNC' : 'Cédula'
}

/** The name of a provincia from its Tabla III code, or null when there is none. */
export function provinceName(code: string | null): string | null {
  if (code === null) return null
  return PROVINCES.find((province) => province.code === code)?.name ?? null
}

export interface ProvinceItem {
  label: string
  value: string
}

/** The items of the provincia filter: "Todas las provincias" first, then Tabla III (ADR 0103). */
export function provinceItems(): ProvinceItem[] {
  return [
    { label: 'Todas las provincias', value: ALL_PROVINCES },
    ...PROVINCES.map(({ code, name }) => ({ label: name, value: code })),
  ]
}

/**
 * The provincia list for what the user has typed in its search box (ADR 0103). It ignores
 * case and accents, and "Todas las provincias" always stays on top, like the approved design.
 */
export function filterProvinceItems(term: string): ProvinceItem[] {
  const items = provinceItems()
  const query = normalize(term)
  if (query === '') return items

  const [all, ...provinces] = items
  return [
    all!,
    ...provinces.filter((item) => normalize(item.label).includes(query)),
  ]
}
