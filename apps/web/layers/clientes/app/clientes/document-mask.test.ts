/**
 * The mask of the document field (S11, ADR 0094, 0095, 0096): the user types digits, dashes
 * appear right after the digit that completes a group, and the stored value is digits only.
 * RNC 1-01-12345-6 (groups 1, 2, 5, 1) and cédula 001-1234567-8 (groups 3, 7, 1).
 */
import { describe, expect, it } from 'vitest'
import { ref } from 'vue'
import type { DocumentType } from '@ecf/shared'
import {
  digitsOf,
  formatDocument,
  maxDocumentDigits,
  nextDocumentInput,
} from './document-mask'
import { useDocumentMask } from '../composables/useDocumentMask'

describe('maxDocumentDigits', () => {
  it('is 9 for an RNC and 11 for a cédula', () => {
    expect(maxDocumentDigits('rnc')).toBe(9)
    expect(maxDocumentDigits('cedula')).toBe(11)
  })
})

describe('digitsOf', () => {
  it.each([
    ['dashes', '1-01-12345-6', '101123456'],
    ['spaces around and inside', ' 001 1234567 8 ', '00112345678'],
    ['letters and symbols', 'a1b2.c3', '123'],
    ['nothing', '', ''],
    ['only separators', '--  ', ''],
  ])('keeps only the digits of %s', (_label, raw, digits) => {
    expect(digitsOf(raw)).toBe(digits)
  })
})

describe('formatDocument: RNC 1-01-12345-6', () => {
  it.each([
    ['', ''],
    ['1', '1-'],
    ['10', '1-0'],
    ['101', '1-01-'],
    ['1011', '1-01-1'],
    ['10112345', '1-01-12345-'],
    ['101123456', '1-01-12345-6'],
  ])('shows %s as "%s"', (digits, shown) => {
    expect(formatDocument('rnc', digits)).toBe(shown)
  })

  it('cuts the digits that pass the 9 of an RNC', () => {
    expect(formatDocument('rnc', '1011234567890')).toBe('1-01-12345-6')
  })
})

describe('formatDocument: cédula 001-1234567-8', () => {
  it.each([
    ['', ''],
    ['0', '0'],
    ['00', '00'],
    ['001', '001-'],
    ['0011', '001-1'],
    ['0011234567', '001-1234567-'],
    ['00112345678', '001-1234567-8'],
  ])('shows %s as "%s"', (digits, shown) => {
    expect(formatDocument('cedula', digits)).toBe(shown)
  })

  it('cuts the digits that pass the 11 of a cédula', () => {
    expect(formatDocument('cedula', '0011234567899')).toBe('001-1234567-8')
  })
})

describe('nextDocumentInput', () => {
  const next = (type: DocumentType, raw: string, previous = '') =>
    nextDocumentInput(type, raw, previous)

  it('adds the dash right after the digit that completes a group', () => {
    expect(next('rnc', '1')).toEqual({ display: '1-', digits: '1' })
    expect(next('rnc', '1-01', '1-0')).toEqual({
      display: '1-01-',
      digits: '101',
    })
  })

  it('accepts a pasted document with dashes, spaces or both', () => {
    expect(next('rnc', '1-01-12345-6')).toEqual({
      display: '1-01-12345-6',
      digits: '101123456',
    })
    expect(next('cedula', ' 001 1234567 8')).toEqual({
      display: '001-1234567-8',
      digits: '00112345678',
    })
  })

  it('cuts a paste that is longer than the document', () => {
    expect(next('rnc', '1011234567890123').digits).toBe('101123456')
    expect(next('cedula', '001123456789012').digits).toBe('00112345678')
  })

  it('ignores letters and symbols', () => {
    expect(next('rnc', '1-a', '1-')).toEqual({ display: '1-', digits: '1' })
    expect(next('rnc', 'abc')).toEqual({ display: '', digits: '' })
  })

  it('deletes a digit when the user deletes the last digit', () => {
    expect(next('rnc', '1-01-1', '1-01-12')).toEqual({
      display: '1-01-1',
      digits: '1011',
    })
  })

  it('deletes the digit before the dash when the user deletes the dash', () => {
    // Without this, "1-01-" would come back after every Backspace and could not be erased.
    expect(next('rnc', '1-01', '1-01-')).toEqual({
      display: '1-0',
      digits: '10',
    })
    expect(next('cedula', '001', '001-')).toEqual({
      display: '00',
      digits: '00',
    })
  })

  it('can erase a document one Backspace at a time, down to nothing', () => {
    let shown = formatDocument('rnc', '101123456')
    for (let i = 0; i < 9; i++) {
      shown = nextDocumentInput('rnc', shown.slice(0, -1), shown).display
    }
    expect(shown).toBe('')
  })

  it('empties the field when the user clears it', () => {
    expect(next('rnc', '', '1-01-12345-6')).toEqual({ display: '', digits: '' })
  })
})

describe('useDocumentMask', () => {
  it('starts empty', () => {
    const mask = useDocumentMask(ref<DocumentType>('rnc'))
    expect(mask.display.value).toBe('')
    expect(mask.digits.value).toBe('')
  })

  it('shows the dashes and keeps only the digits as the value to save', () => {
    const mask = useDocumentMask(ref<DocumentType>('rnc'))
    mask.onInput('1')
    mask.onInput('1-01')
    mask.onInput('1-01-12345-6')
    expect(mask.display.value).toBe('1-01-12345-6')
    expect(mask.digits.value).toBe('101123456')
  })

  it('starts from digits that are already saved (editing a client)', () => {
    const mask = useDocumentMask(ref<DocumentType>('cedula'), '00112345678')
    expect(mask.display.value).toBe('001-1234567-8')
    expect(mask.digits.value).toBe('00112345678')
  })

  it('follows the document type: the same digits get another mask and length (ADR 0095)', () => {
    const type = ref<DocumentType>('cedula')
    const mask = useDocumentMask(type, '00112345678')

    type.value = 'rnc'

    expect(mask.display.value).toBe('0-01-12345-6')
    expect(mask.digits.value).toBe('001123456')
  })

  it('accepts a getter as the type', () => {
    const type = ref<DocumentType>('rnc')
    const mask = useDocumentMask(() => type.value)
    mask.onInput('101123456')
    expect(mask.display.value).toBe('1-01-12345-6')
  })

  it('can be reset to empty or to other digits', () => {
    const mask = useDocumentMask(ref<DocumentType>('rnc'), '101123456')
    mask.reset()
    expect(mask.digits.value).toBe('')
    mask.reset('130456789')
    expect(mask.display.value).toBe('1-30-45678-9')
  })
})
