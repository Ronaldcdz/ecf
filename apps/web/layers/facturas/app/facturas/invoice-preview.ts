import { countedLines, emptyLine } from './invoice-lines'
import type { LineForm } from './invoice-lines'

// How the preview modal fits a Carta sheet on a small screen (T7, S4; board 06-modal-movil.html): the sheet
// keeps its 816 px layout and is scaled down to the width of the viewer, like the board's `scale(0.4485)`.
// Pure, so Vitest checks the numbers; the component only measures the viewer and applies the result.

/** Width of one sheet in px: 8.5 in at 96 dpi, Carta (ADR 0203). Keep in sync with `w-204` in FacturaHoja. */
export const SHEET_WIDTH_PX = 816

/**
 * The scale that makes a sheet fit `availableWidth` px: 1 when it already fits (a sheet is never enlarged),
 * and 1 while the width is unknown (0 before the first measure), so nothing is hidden before measuring.
 * Rounded to 4 decimals so a sub-pixel change of the viewer does not re-render the sheet.
 */
export function fitScale(availableWidth: number): number {
  if (!(availableWidth > 0) || availableWidth >= SHEET_WIDTH_PX) return 1
  return Math.round((availableWidth / SHEET_WIDTH_PX) * 10_000) / 10_000
}

/** A row as "Agregar línea" creates it, whatever its key: the user has not typed anything in it. */
function isBlank(line: LineForm): boolean {
  return JSON.stringify({ ...line, key: '' }) === JSON.stringify(emptyLine(''))
}

/**
 * The notice of the modal for the rows that are not on the sheet because they do not count in the totals
 * (no ITBIS rate or a number that is not valid), or null when there are none (ADR 0212).
 */
export function incompleteLinesText(
  lines: readonly LineForm[],
  discountsOn: boolean,
): string | null {
  const count = lines.filter(
    (line) => !isBlank(line) && countedLines([line], discountsOn).length === 0,
  ).length
  if (count === 0) return null
  return count === 1
    ? '1 línea incompleta no se muestra.'
    : `${count} líneas incompletas no se muestran.`
}
