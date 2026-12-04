/**
 * useFacturas wires the real pieces (S5). `useState` is a Nuxt auto-import, so in plain Vitest
 * it is a global the test replaces: one ref per key, like Nuxt keeps one per key for the app.
 */
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { ref } from 'vue'
import type { Ref } from 'vue'
import { useFacturas } from './useFacturas'

beforeEach(() => {
  const store = new Map<string, Ref<unknown>>()
  vi.stubGlobal('useState', (key: string, init: () => unknown) => {
    if (!store.has(key)) store.set(key, ref(init()))
    return store.get(key)
  })
})

afterEach(() => {
  vi.unstubAllGlobals()
})

describe('useFacturas', () => {
  it('gives the pages the invoice, its state and the actions, but not the internal load counter', () => {
    expect(Object.keys(useFacturas()).sort()).toEqual([
      'emit',
      'errorMessage',
      'factura',
      'load',
      'status',
    ])
  })

  it('starts idle with no invoice and no error', () => {
    const { factura, status, errorMessage } = useFacturas()
    expect(factura.value).toBeNull()
    expect(status.value).toBe('idle')
    expect(errorMessage.value).toBeNull()
  })

  // The form emits and the emitted page reads: both must see the same invoice (S5).
  it('gives every caller the same shared invoice', () => {
    expect(useFacturas().factura).toBe(useFacturas().factura)
  })
})
