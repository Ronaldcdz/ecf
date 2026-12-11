<script setup lang="ts">
// The desktop filter bar (S1, S7–S10; ADRs 0174, 0175): one button per filter with its value; an active one
// has a primary border and background. Presentational: it emits each change, and the page puts it in the URL,
// so the filters apply at once and go back to page 1 (ADR 0167).
import { E_CF_TYPES, INVOICE_STATUSES } from '@ecf/shared'
import type {
  Cliente,
  ECfTypeCode,
  InvoiceListQuery,
  InvoiceStatus,
} from '@ecf/shared'
import {
  DATE_OPTIONS,
  dateFilterChange,
  dateFilterText,
  dateOptionOf,
  statusFilterText,
  typeFilterText,
} from '../facturas/invoice-list-filters'
import type { DateOption } from '../facturas/invoice-list-filters'
import type { FilterChange } from '../facturas/invoice-list-query'

const props = defineProps<{
  query: InvoiceListQuery
  clientes: Cliente[]
  clientesLoading: boolean
  hasFilters: boolean
  today: string
}>()
const emit = defineEmits<{ change: [change: FilterChange]; clear: [] }>()

// The option marked in the menu. A local copy: choosing "Personalizado" changes no filter until the range
// is complete, but the menu must already mark it.
const dateOption = ref<DateOption>('todas')
watch(
  () => [props.query.from, props.query.to],
  () => {
    dateOption.value = dateOptionOf(
      props.query.from,
      props.query.to,
      props.today,
    )
  },
  { immediate: true },
)
function chooseDate(option: DateOption) {
  dateOption.value = option
  const change = dateFilterChange(option, props.today)
  if (change) emit('change', change)
}

const dateActive = computed(
  () => props.query.from !== null || props.query.to !== null,
)
const dateText = computed(() =>
  dateFilterText(props.query.from, props.query.to, props.today),
)

const types = computed({
  get: () => [...props.query.type],
  set: (type: ECfTypeCode[]) => emit('change', { type }),
})
const statuses = computed({
  get: () => [...props.query.status],
  set: (status: InvoiceStatus[]) => emit('change', { status }),
})
const typeItems = [...E_CF_TYPES]
const statusItems = [...INVOICE_STATUSES]
</script>

<template>
  <div
    role="group"
    aria-label="Filtros"
    class="flex flex-wrap items-center gap-2"
  >
    <!-- The menu is a dialog named by its button ("Fecha: Hoy"), as Reka links them. -->
    <UPopover :content="{ align: 'start' }">
      <UButton
        :color="dateActive ? 'primary' : 'neutral'"
        :variant="dateActive ? 'subtle' : 'outline'"
        icon="i-lucide-calendar"
        trailing-icon="i-lucide-chevron-down"
      >
        <span class="text-muted">Fecha:</span>
        <span class="text-highlighted">{{ dateText }}</span>
      </UButton>

      <template #content>
        <div class="flex">
          <URadioGroup
            :model-value="dateOption"
            :items="[...DATE_OPTIONS]"
            value-key="code"
            label-key="label"
            aria-label="Periodo"
            class="w-44 border-r border-default p-3"
            @update:model-value="(code) => chooseDate(code as DateOption)"
          />
          <FacturasDateRange
            :from="query.from"
            :to="query.to"
            :today="today"
            @change="(change) => emit('change', change)"
          />
        </div>
      </template>
    </UPopover>

    <FacturasClienteFilter
      :cliente-id="query.clienteId"
      :clientes="clientes"
      :loading="clientesLoading"
      with-prefix
      @change="(change) => emit('change', change)"
    />

    <USelectMenu
      v-model="types"
      :items="typeItems"
      value-key="code"
      label-key="label"
      multiple
      :search-input="false"
      :highlight="query.type.length > 0"
      :class="query.type.length > 0 ? 'bg-primary/10' : undefined"
      :ui="{ content: 'min-w-56' }"
    >
      <template #default>
        <span class="text-muted">Tipo:</span>
        {{ typeFilterText(query.type) }}
      </template>
    </USelectMenu>

    <USelectMenu
      v-model="statuses"
      :items="statusItems"
      value-key="code"
      label-key="label"
      multiple
      :search-input="false"
      :highlight="query.status.length > 0"
      :class="query.status.length > 0 ? 'bg-primary/10' : undefined"
      :ui="{ content: 'min-w-64' }"
    >
      <template #default>
        <span class="text-muted">Estado:</span>
        {{ statusFilterText(query.status) }}
      </template>
      <template #item-label="{ item }">
        <FacturaEstadoBadge :status="item.code" />
      </template>
    </USelectMenu>

    <UButton
      v-if="hasFilters"
      color="neutral"
      variant="ghost"
      icon="i-lucide-x"
      label="Limpiar filtros"
      @click="emit('clear')"
    />
  </div>
</template>
