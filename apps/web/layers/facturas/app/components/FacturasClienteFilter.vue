<script setup lang="ts">
// The cliente filter (S8; ADR 0164): a searchable select of the clients, one at most. The list comes from
// `useClientes` through the page (ADR 0153). The desktop bar shows "Cliente:" before the value (ADR 0174).
import type { Cliente } from '@ecf/shared'
import { clienteFilterText } from '../facturas/invoice-list-filters'
import type { FilterChange } from '../facturas/invoice-list-query'

const props = defineProps<{
  clienteId: string | null
  clientes: Cliente[]
  loading: boolean
  withPrefix?: boolean
}>()
const emit = defineEmits<{ change: [change: FilterChange] }>()

// "Todos" is the first option, so the filter can be removed from the menu itself. Its id is 'todos', never a
// client's (they are UUIDs), and it goes to the URL as no filter. Not '': Reka reserves it for "no value".
const ALL = 'todos'
const items = computed(() => [
  { id: ALL, businessName: 'Todos', documentNumber: '' },
  ...props.clientes,
])
const chosen = computed({
  get: () => props.clienteId ?? ALL,
  set: (id: string) => emit('change', { clienteId: id === ALL ? null : id }),
})
const text = computed(() => clienteFilterText(props.clienteId, props.clientes))
const active = computed(() => props.clienteId !== null)
// The button is named by its text ("Cliente: Todos"); without the prefix the name still says the filter.
// A constant, not an inline object: the input type has no aria-label, but UInput passes it to the <input>.
const searchInput = {
  placeholder: 'Buscar por nombre, RNC o cédula',
  'aria-label': 'Buscar cliente',
}
</script>

<template>
  <USelectMenu
    v-model="chosen"
    :items="items"
    value-key="id"
    label-key="businessName"
    :filter-fields="['businessName', 'documentNumber']"
    :search-input="searchInput"
    :loading="loading"
    :highlight="active"
    :class="active ? 'bg-primary/10' : undefined"
    :ui="{ content: 'min-w-72' }"
    icon="i-lucide-user"
    :aria-label="withPrefix ? undefined : `Cliente: ${text}`"
  >
    <template #default>
      <span v-if="withPrefix" class="text-muted">Cliente:</span>
      {{ text }}
    </template>
    <template #empty>Ningún cliente coincide con la búsqueda.</template>
  </USelectMenu>
</template>
