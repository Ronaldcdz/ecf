<script setup lang="ts">
// The bar above the list: the filters to the left and "Nueva factura" to the right (ADR 0174). On phones the
// four filters do not fit, so they go to a "Filtros" panel (ADR 0178). Presentational: the page owns the query.
import type { Cliente, InvoiceListQuery } from '@ecf/shared'
import type { FilterChange } from '../facturas/invoice-list-query'

defineProps<{
  query: InvoiceListQuery
  clientes: Cliente[]
  clientesLoading: boolean
  hasFilters: boolean
  total: number
  today: string
}>()
const emit = defineEmits<{ change: [change: FilterChange]; clear: [] }>()
</script>

<template>
  <div class="flex items-start justify-between gap-2">
    <FacturasFilters
      class="hidden md:flex"
      :query="query"
      :clientes="clientes"
      :clientes-loading="clientesLoading"
      :has-filters="hasFilters"
      :today="today"
      @change="(change) => emit('change', change)"
      @clear="emit('clear')"
    />
    <div class="md:hidden">
      <FacturasFiltersDrawer
        :query="query"
        :clientes="clientes"
        :clientes-loading="clientesLoading"
        :total="total"
        :today="today"
        @change="(change) => emit('change', change)"
        @clear="emit('clear')"
      />
    </div>

    <!-- "Nueva" on phones and "Nueva factura" from md up, like the design. -->
    <UButton icon="i-lucide-plus" to="/facturas/nueva" class="shrink-0">
      <span class="md:hidden">Nueva</span>
      <span class="hidden md:inline">Nueva factura</span>
    </UButton>
  </div>
</template>
