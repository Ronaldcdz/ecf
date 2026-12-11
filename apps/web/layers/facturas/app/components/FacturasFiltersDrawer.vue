<script setup lang="ts">
// The mobile filters (ADR 0178): a "Filtros" button with the number of active filters opens a bottom panel.
// Each change applies at once (ADR 0167), so "Ver N facturas" only closes the panel; N is the filtered total
// the server already sent.
import { E_CF_TYPES, INVOICE_STATUSES } from '@ecf/shared'
import type {
  Cliente,
  ECfTypeCode,
  InvoiceListQuery,
  InvoiceStatus,
} from '@ecf/shared'
import {
  activeFilterCount,
  DATE_OPTIONS,
  dateFilterChange,
  dateOptionOf,
  seeResultsText,
} from '../facturas/invoice-list-filters'
import type { DateOption } from '../facturas/invoice-list-filters'
import type { FilterChange } from '../facturas/invoice-list-query'

const props = defineProps<{
  query: InvoiceListQuery
  clientes: Cliente[]
  clientesLoading: boolean
  total: number
  today: string
}>()
const emit = defineEmits<{ change: [change: FilterChange]; clear: [] }>()

const open = ref(false)
const count = computed(() => activeFilterCount(props.query))
// The badge is a number; the name says what it counts.
const buttonLabel = computed(() =>
  count.value === 0
    ? 'Filtros'
    : `Filtros, ${count.value} ${count.value === 1 ? 'activo' : 'activos'}`,
)

// As on desktop, "Personalizado" is marked before its range is complete; then it shows the calendar.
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

// The checkboxes work with text values; the query keeps the type codes as numbers.
const types = computed({
  get: () => props.query.type.map(String),
  set: (type: string[]) =>
    emit('change', { type: type.map((code) => Number(code) as ECfTypeCode) }),
})
const statuses = computed({
  get: () => [...props.query.status],
  set: (status: InvoiceStatus[]) => emit('change', { status }),
})
const typeItems = E_CF_TYPES.map((t) => ({
  value: String(t.code),
  label: t.label,
}))
const statusItems = INVOICE_STATUSES.map((s) => ({
  value: s.code,
  label: s.label,
}))
</script>

<template>
  <UDrawer v-model:open="open" title="Filtros">
    <UButton
      color="neutral"
      variant="outline"
      icon="i-lucide-funnel"
      :aria-label="buttonLabel"
    >
      Filtros
      <UBadge
        v-if="count > 0"
        :label="String(count)"
        size="sm"
        aria-hidden="true"
      />
    </UButton>

    <template #body>
      <div class="flex flex-col gap-6">
        <fieldset class="flex flex-col gap-2">
          <legend class="mb-2 text-sm font-medium text-default">
            Fecha de emisión
          </legend>
          <div class="flex flex-wrap gap-2">
            <UButton
              v-for="option in DATE_OPTIONS"
              :key="option.code"
              :label="option.label"
              :aria-pressed="dateOption === option.code"
              :color="dateOption === option.code ? 'primary' : 'neutral'"
              :variant="dateOption === option.code ? 'subtle' : 'outline'"
              class="rounded-full"
              @click="chooseDate(option.code)"
            />
          </div>
          <FacturasDateRange
            v-if="dateOption === 'personalizado'"
            :from="query.from"
            :to="query.to"
            :today="today"
            @change="(change) => emit('change', change)"
          />
        </fieldset>

        <div class="flex flex-col gap-2">
          <p aria-hidden="true" class="text-sm font-medium text-default">
            Cliente
          </p>
          <FacturasClienteFilter
            :cliente-id="query.clienteId"
            :clientes="clientes"
            :loading="clientesLoading"
            class="w-full"
            @change="(change) => emit('change', change)"
          />
        </div>

        <UCheckboxGroup v-model="types" legend="Tipo" :items="typeItems" />
        <UCheckboxGroup
          v-model="statuses"
          legend="Estado"
          :items="statusItems"
        />
      </div>
    </template>

    <template #footer>
      <div class="flex gap-3">
        <UButton
          color="neutral"
          variant="outline"
          label="Limpiar filtros"
          class="flex-1 justify-center"
          @click="emit('clear')"
        />
        <UButton
          :label="seeResultsText(total)"
          class="flex-1 justify-center"
          @click="open = false"
        />
      </div>
    </template>
  </UDrawer>
</template>
