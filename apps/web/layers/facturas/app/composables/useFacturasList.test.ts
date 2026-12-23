/**
 * useFacturasList wires the URL to the list (listado S5, S10; ADRs 0158, 0166, 0167). `useState`, `useRoute`
 * and `useRouter` are Nuxt auto-imports, so in plain Vitest they are globals the test replaces; the
 * demo fetcher, which the request module calls, is a mocked module.
 */
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { nextTick, reactive, ref } from 'vue'
import type { Ref } from 'vue'
import type { InvoiceList } from '@ecf/shared'
import { useFacturasList } from './useFacturasList'

const fetchMock = vi.hoisted(() => vi.fn())
vi.mock('../../../../demo/demo-fetcher', () => ({ demoFetcher: fetchMock }))

const LIST: InvoiceList = { items: [], total: 4, totalUnfiltered: 9 }

let route: { query: Record<string, unknown> }
let push: ReturnType<typeof vi.fn>

beforeEach(() => {
  const store = new Map<string, Ref<unknown>>()
  vi.stubGlobal('useState', (key: string, init: () => unknown) => {
    if (!store.has(key)) store.set(key, ref(init()))
    return store.get(key)
  })
  route = reactive({ query: {} })
  // Like Vue Router: pushing a location changes the current route.
  push = vi.fn((location: { query: Record<string, unknown> }) => {
    route.query = location.query
    return Promise.resolve()
  })
  vi.stubGlobal('useRoute', () => route)
  vi.stubGlobal('useRouter', () => ({ push }))
  fetchMock.mockReset().mockResolvedValue(LIST)
})

afterEach(() => {
  vi.unstubAllGlobals()
})

/** Lets the watcher and the pending request finish. */
async function settle() {
  await nextTick()
  await new Promise((resolve) => setTimeout(resolve, 0))
}

describe('useFacturasList', () => {
  it('loads the list of the URL as soon as it starts', async () => {
    route.query = { type: '32', page: '2' }
    const { list, status } = useFacturasList()
    await settle()
    expect(fetchMock).toHaveBeenCalledWith('/api/facturas', {
      method: 'GET',
      query: { page: '2', type: ['32'] },
    })
    expect(list.value).toEqual(LIST)
    expect(status.value).toBe('success')
  })

  it('reads the query from the URL, ignoring invalid values (ADR 0166)', () => {
    route.query = { type: ['31', '99'], page: 'x' }
    expect(useFacturasList().query.value).toMatchObject({ page: 1, type: [31] })
  })

  it('a filter change pushes the URL on page 1, which loads the new list (ADRs 0166, 0167)', async () => {
    route.query = { page: '3', type: '31' }
    const { setFilters } = useFacturasList()
    await settle()
    await setFilters({ status: ['rechazado'] })
    await settle()
    expect(push).toHaveBeenLastCalledWith({
      query: { type: ['31'], status: ['rechazado'] },
    })
    expect(fetchMock).toHaveBeenLastCalledWith('/api/facturas', {
      method: 'GET',
      query: { type: ['31'], status: ['rechazado'] },
    })
  })

  it('a page change keeps the filters in the URL (ADR 0159)', async () => {
    route.query = { type: '31' }
    const { setPage } = useFacturasList()
    await setPage(2)
    expect(push).toHaveBeenLastCalledWith({
      query: { page: '2', type: ['31'] },
    })
  })

  it('"Limpiar filtros" leaves a URL without filters, on page 1 (ADR 0174)', async () => {
    route.query = { page: '2', type: '31', from: '2026-11-01' }
    const { clearFilters, hasFilters } = useFacturasList()
    expect(hasFilters.value).toBe(true)
    await clearFilters()
    expect(push).toHaveBeenLastCalledWith({ query: {} })
    expect(hasFilters.value).toBe(false)
  })

  it('"Reintentar" loads the same query again (S13)', async () => {
    route.query = { type: '32' }
    const { reload } = useFacturasList()
    await settle()
    await reload()
    expect(fetchMock).toHaveBeenCalledTimes(2)
  })

  it('gives the page count and whether the page is after the last one', async () => {
    route.query = { page: '9' }
    fetchMock.mockResolvedValue({ items: [], total: 25, totalUnfiltered: 25 })
    const { pageCount, pageOutOfRange } = useFacturasList()
    await settle()
    expect(pageCount.value).toBe(3)
    expect(pageOutOfRange.value).toBe(true)
  })
})
