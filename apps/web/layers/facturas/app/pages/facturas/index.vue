<script setup lang="ts">
// The invoice list (listado S1–S3, S5, S7–S13). Container component: `useFacturasList` reads the page and the
// filters from the URL and loads the list; this page chooses which state to show. The pieces are presentational.
import { todayInSantoDomingo } from '@ecf/shared'
import type { InvoiceListItem } from '@ecf/shared'
import { goToPage, toRouteQuery } from '../../facturas/invoice-list-query'
import { countText, listView } from '../../facturas/invoice-list-view'

definePageMeta({ title: 'Facturas' })
useHead({ title: 'Facturas' })

const {
  query,
  list,
  status,
  hasFilters,
  pageCount,
  setFilters,
  setPage,
  clearFilters,
  reload,
} = useFacturasList()

// The cliente filter lists the clients through their public composable (ADR 0153); one load for the whole app.
const { clientes, status: clientesStatus, load: loadClientes } = useClientes()
onMounted(() => {
  if (clientesStatus.value === 'idle') void loadClientes()
})
const clientesLoading = computed(
  () => clientesStatus.value === 'idle' || clientesStatus.value === 'loading',
)
// The date shortcuts count from today in Santo Domingo (ADR 0141).
const today = todayInSantoDomingo()

// The table and the cards never coexist: a phone does not build the table it would hide (ADR 0229).
const isWide = useIsWide()

const view = computed(() => listView(status.value, list.value))

// The footer stays while another page loads, so the button that was pressed keeps the keyboard focus.
const showPagination = computed(
  () =>
    (view.value === 'list' || view.value === 'loading') &&
    pageCount.value > 1 &&
    query.value.page <= pageCount.value,
)

const firstPage = computed(() => ({
  query: toRouteQuery(goToPage(query.value, 1)),
}))

const open = (factura: InvoiceListItem) => navigateTo(`/facturas/${factura.id}`)
</script>

<template>
  <div class="flex flex-col gap-4 p-4 md:p-6">
    <FacturasToolbar
      v-if="view !== 'empty'"
      :query="query"
      :clientes="clientes"
      :clientes-loading="clientesLoading"
      :has-filters="hasFilters"
      :total="list?.total ?? 0"
      :today="today"
      @change="setFilters"
      @clear="clearFilters"
    />

    <FacturasSkeleton v-if="view === 'loading'" />

    <UAlert
      v-else-if="view === 'error'"
      role="alert"
      color="error"
      variant="subtle"
      icon="i-lucide-circle-alert"
      title="No se pudieron cargar las facturas"
      description="Revisa tu conexión e inténtalo de nuevo."
      :actions="[
        {
          label: 'Reintentar',
          icon: 'i-lucide-refresh-cw',
          color: 'neutral',
          variant: 'outline',
          onClick: () => reload(),
        },
      ]"
    />

    <UEmpty
      v-else-if="view === 'empty'"
      icon="i-lucide-file-text"
      title="Aún no tienes facturas"
      description="Emite tu primera factura de crédito fiscal o de consumo y aparecerá aquí."
      :actions="[
        {
          label: 'Nueva factura',
          icon: 'i-lucide-plus',
          to: '/facturas/nueva',
        },
      ]"
    />

    <UEmpty
      v-else-if="view === 'no-results'"
      icon="i-lucide-funnel"
      title="Ninguna factura coincide con los filtros"
      description="Prueba con otro periodo, cliente o estado."
      :actions="[
        {
          label: 'Limpiar filtros',
          color: 'neutral',
          variant: 'outline',
          onClick: () => clearFilters(),
        },
      ]"
    />

    <UEmpty
      v-else-if="view === 'out-of-range'"
      icon="i-lucide-file-x"
      title="Esta página no existe"
      :description="`La lista llega hasta la página ${pageCount}.`"
      :actions="[
        {
          label: 'Ir a la página 1',
          color: 'neutral',
          variant: 'outline',
          to: firstPage,
        },
      ]"
    />

    <template v-else-if="list">
      <p class="text-sm text-muted">{{ countText(list.total) }}</p>
      <FacturasTable v-if="isWide" :facturas="list.items" @open="open" />
      <FacturasCards v-else :facturas="list.items" />
    </template>

    <FacturasPagination
      v-if="showPagination && list"
      :wide="isWide"
      :page="query.page"
      :page-count="pageCount"
      :total="list.total"
      @change="setPage"
    />
  </div>
</template>
