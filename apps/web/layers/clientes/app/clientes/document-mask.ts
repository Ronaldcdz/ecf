// The mask of the document field (S11, ADR 0094-0096). Pure functions, so Vitest tests them
// without a browser. The field shows the formatted text; the value to save is digits only.
import type { DocumentType } from '@ecf/shared'

// Size of each group: RNC 1-01-12345-6 and cédula 001-1234567-8 (S11).
const GROUPS: Record<DocumentType, readonly number[]> = {
  rnc: [1, 2, 5, 1],
  cedula: [3, 7, 1],
}

export function maxDocumentDigits(type: DocumentType): number {
  return GROUPS[type].reduce((total, size) => total + size, 0)
}

/** Everything that is not a digit is dropped: dashes, spaces, letters, symbols. */
export function digitsOf(raw: string): string {
  return raw.replace(/\D/g, '')
}

/**
 * The text to show for some digits. A dash appears right after the digit that completes a
 * group, except after the last one: "1" shows "1-", and "101123456" shows "1-01-12345-6".
 * Digits past the length of the type are cut.
 */
export function formatDocument(type: DocumentType, digits: string): string {
  const clean = digitsOf(digits).slice(0, maxDocumentDigits(type))
  const groups = GROUPS[type]
  let shown = ''
  let start = 0

  for (const [index, size] of groups.entries()) {
    const part = clean.slice(start, start + size)
    if (part === '') break
    shown += part
    if (part.length === size && index < groups.length - 1) shown += '-'
    start += size
  }
  return shown
}

export interface DocumentInput {
  display: string
  digits: string
}

/**
 * What the field holds after the user changes it. `previousDisplay` is the text that was
 * shown before. If the only change is that a separator disappeared, the user pressed
 * Backspace on a dash: the digit before it is removed too. Without that rule the dash
 * would come back after every Backspace and the field could not be erased.
 */
export function nextDocumentInput(
  type: DocumentType,
  raw: string,
  previousDisplay: string,
): DocumentInput {
  let digits = digitsOf(raw)
  const removedOnlySeparators =
    raw.length < previousDisplay.length && digits === digitsOf(previousDisplay)
  if (removedOnlySeparators) digits = digits.slice(0, -1)

  const cut = digits.slice(0, maxDocumentDigits(type))
  return { display: formatDocument(type, cut), digits: cut }
}
