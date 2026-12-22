/**
 * Print styles of the invoice document (S7): Carta paper (ADR 0203) and only the document on the printed
 * page (ADR 0201). Read as text; the printed result itself is checked by the E2E tests of T7 and T8.
 */
import { describe, expect, it } from 'vitest'
import printCss from './invoice-print.css?raw'

/** Returns the body of a CSS block such as `@page invoice-sheet { ... }`. */
function cssBlock(selector: string): string {
  const escaped = selector.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
  return printCss.match(new RegExp(`${escaped}\\s*\\{([^}]*)\\}`))?.[1] ?? ''
}

describe('invoice print styles (S7)', () => {
  it('prints each sheet on Carta paper with no browser margin (ADR 0203)', () => {
    const page = cssBlock('@page invoice-sheet')
    expect(page).toContain('size: letter;')
    expect(page).toContain('margin: 0;')
  })

  it('hides the rest of the app while the print copy is on the page (ADR 0201)', () => {
    expect(printCss).toMatch(/@media print\s*\{/)
    expect(
      cssBlock('body:has(> .invoice-print) > :not(.invoice-print)'),
    ).toContain('display: none !important;')
  })

  it('uses the Carta page only for the invoice sheets, so other pages keep the browser margins', () => {
    expect(cssBlock('.invoice-print .invoice-sheet')).toContain(
      'page: invoice-sheet;',
    )
    expect(printCss).not.toMatch(/@page\s*\{/)
  })
})
