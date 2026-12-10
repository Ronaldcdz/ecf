import { computed, watch } from 'vue'
import type { InvoiceList } from '@ecf/shared'
import { listFacturas } from '../facturas/facturas-request'
import { createFacturasList } from '../facturas/create-facturas-list'
import type {
  FacturasListState,
  FacturasListStatus,
} from '../facturas/create-facturas-list'
import {
  applyFilters,
  goToPage,
  hasFilters as anyFilter,
  isPageOutOfRange,
  listQueryFromRoute,
  NO_FILTERS,
  pageCount as pagesOf,
  toRouteQuery,
} from '../facturas/invoice-list-query'
import type { FilterChange } from '../facturas/invoice-list-query'

/**
 * The invoice list page (listado S4, S5, S10). The URL is the source of truth (ADR 0166): the query is read
 * from it, every change pushes a new URL (so "back" restores the previous filters) and each URL loads its list.
 * Call it once, in the page: each call watches the URL, so a second call would load twice. The filter bar and
 * the table get what they need as props. Components never call `$fetch`: they use this composable.
 */
export function useFacturasList() {
  const route = useRoute()
  const router = useRouter()

  const state: FacturasListState = {
    list: useState<InvoiceList | null>('facturas-list:list', () => null),
    status: useState<FacturasListStatus>('facturas-list:status', () => 'idle'),
    errorMessage: useState<string | null>('facturas-list:error', () => null),
    latestLoad: useState<number>('facturas-list:latest-load', () => 0),
  }
  const { load } = createFacturasList({
    api: { list: (query) => listFacturas(query) },
    state,
  })

  const query = computed(() => listQueryFromRoute(route.query))
  // Only in the browser: on the server nobody waits for the answer, so it would be a wasted request.
  // The first paint is the skeleton, as in clientes and servicios, which load in `onMounted`.
  if (!import.meta.server)
    watch(query, (current) => load(current), { immediate: true })

  // `push`, not `replace`: each change is an entry in the history (ADR 0166).
  const navigate = (next: typeof NO_FILTERS) =>
    router.push({ query: toRouteQuery(next) })

  return {
    query,
    list: state.list,
    status: state.status,
    errorMessage: state.errorMessage,
    hasFilters: computed(() => anyFilter(query.value)),
    pageCount: computed(() =>
      state.list.value ? pagesOf(state.list.value) : 0,
    ),
    pageOutOfRange: computed(
      () => state.list.value !== null && isPageOutOfRange(state.list.value),
    ),
    setFilters: (change: FilterChange) =>
      navigate(applyFilters(query.value, change)),
    setPage: (page: number) => navigate(goToPage(query.value, page)),
    clearFilters: () => navigate(NO_FILTERS),
    /** "Reintentar" (S13). */
    reload: () => load(query.value),
  }
}
