/**
 * useServicios wires the real pieces (S1). `useState` is a Nuxt auto-import, so in plain Vitest
 * it is a global the test replaces: one ref per key, like Nuxt keeps one per key for the app.
 */
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { ref } from 'vue'
import type { Ref } from 'vue'
import { useServicios } from './useServicios'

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

describe('useServicios', () => {
  it('gives the pages the list, its state and the actions, but not the internal load bookkeeping', () => {
    expect(Object.keys(useServicios()).sort()).toEqual([
      'create',
      'errorMessage',
      'load',
      'servicios',
      'status',
      'update',
    ])
  })

  it('starts idle with an empty list and no error', () => {
    const { servicios, status, errorMessage } = useServicios()
    expect(servicios.value).toEqual([])
    expect(status.value).toBe('idle')
    expect(errorMessage.value).toBeNull()
  })

  // The list page and the modal each call useServicios(); both must see the same list (ADR 0117).
  it('gives every caller the same shared list', () => {
    const page = useServicios()
    const modal = useServicios()
    expect(modal.servicios).toBe(page.servicios)
    expect(modal.status).toBe(page.status)
    expect(modal.errorMessage).toBe(page.errorMessage)
  })
})
