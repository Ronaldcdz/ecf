import { describe, expect, it } from 'vitest'
import { emptyLine } from './invoice-lines'
import type { LineForm } from './invoice-lines'
import {
  SHEET_WIDTH_PX,
  fitScale,
  incompleteLinesText,
} from './invoice-preview'

describe('fitScale (the sheet scales down to the viewer, never up)', () => {
  it('keeps the sheet at full size when the viewer is at least as wide', () => {
    expect(fitScale(SHEET_WIDTH_PX)).toBe(1)
    expect(fitScale(1280)).toBe(1)
  })

  it('shrinks the sheet to the viewer width on a phone', () => {
    // 390 px screen minus 2 × 16 px of modal padding.
    expect(fitScale(358)).toBe(0.4387)
    // The board 06 case: a 366 px viewer scales the 816 px sheet by 0.4485.
    expect(fitScale(366)).toBe(0.4485)
  })

  it('keeps the width of the scaled sheet inside the viewer', () => {
    for (const width of [200, 320, 414, 600, 815]) {
      expect(SHEET_WIDTH_PX * fitScale(width)).toBeLessThanOrEqual(width + 0.5)
    }
  })

  it('does not scale before the viewer has a width', () => {
    expect(fitScale(0)).toBe(1)
    expect(fitScale(-5)).toBe(1)
    expect(fitScale(Number.NaN)).toBe(1)
  })
})

describe('incompleteLinesText (rows typed but left out of the sheet, ADR 0212)', () => {
  const line = (fields: Partial<LineForm>): LineForm => ({
    ...emptyLine(crypto.randomUUID()),
    ...fields,
  })
  const complete = line({ name: 'Soporte', priceText: '100', itbisRate: 1 })
  const noRate = line({ name: 'Soporte', priceText: '100' })
  const badPrice = line({ name: 'Soporte', priceText: 'abc', itbisRate: 1 })

  it('says nothing when every line is on the sheet', () => {
    expect(incompleteLinesText([complete], false)).toBeNull()
    expect(incompleteLinesText([], false)).toBeNull()
  })

  it('does not count a blank row nobody touched', () => {
    expect(incompleteLinesText([complete, line({})], false)).toBeNull()
  })

  it('counts a line with no ITBIS rate, in singular', () => {
    expect(incompleteLinesText([complete, noRate], false)).toBe(
      '1 línea incompleta no se muestra.',
    )
  })

  it('counts several lines, also with a number that is not valid', () => {
    expect(incompleteLinesText([noRate, complete, badPrice], false)).toBe(
      '2 líneas incompletas no se muestran.',
    )
  })

  it('counts a line with a discount that is not valid only while discounts are on', () => {
    const badDiscount = line({ ...complete, discountText: 'abc' })
    expect(incompleteLinesText([badDiscount], true)).toBe(
      '1 línea incompleta no se muestra.',
    )
    expect(incompleteLinesText([badDiscount], false)).toBeNull()
  })
})
