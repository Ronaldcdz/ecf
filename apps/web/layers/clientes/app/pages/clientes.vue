<script setup lang="ts">
// The clients list (S1, S3, S7, S14). Container component: it owns the search and the filter,
// asks `useClientes` for the data and chooses which state to show. The pieces it shows are
// presentational (ClientesToolbar, ClientesTable, ClientesCards, ClientesSkeleton).
import type { Cliente } from '@ecf/shared'
import {
  ALL_PROVINCES,
  filterClientes,
  hasActiveFilters,
  listCountText,
} from '../clientes/clientes-view'

definePageMeta({ title: 'Clientes' })
useHead({ title: 'Clientes' })

const { clientes, status, load } = useClientes()

const search = ref('')
const province = ref(ALL_PROVINCES)

const filters = computed(() => ({
  search: search.value,
  province: province.value,
}))
const filtered = computed(() => filterClientes(clientes.value, filters.value))
const filtersActive = computed(() => hasActiveFilters(filters.value))

// "idle" is the moment before the first request: the page shows the skeleton, not an empty list.
const isLoading = computed(
  () => status.value === 'idle' || status.value === 'loading',
)
const isError = computed(() => status.value === 'error')
const isEmpty = computed(
  () => status.value === 'success' && clientes.value.length === 0,
)
const hasNoMatches = computed(
  () =>
    status.value === 'success' &&
    clientes.value.length > 0 &&
    filtered.value.length === 0,
)
const showList = computed(
  () => status.value === 'success' && filtered.value.length > 0,
)

// The list loads once (S7, ADR 0088): coming back to the page keeps the clients already loaded.
onMounted(() => {
  if (status.value === 'idle') void load()
})

// The modal is for a new client, or for the one being edited (S8).
const modalOpen = ref(false)
const editing = ref<Cliente>()

function openCreate() {
  editing.value = undefined
  modalOpen.value = true
}

function openEdit(cliente: Cliente) {
  editing.value = cliente
  modalOpen.value = true
}

function clearFilters() {
  search.value = ''
  province.value = ALL_PROVINCES
}
</script>

<template>
  <div class="flex flex-col gap-4 p-4 md:p-6">
    <ClientesToolbar
      v-if="!isEmpty"
      v-model:search="search"
      v-model:province="province"
      :filters-active="filtersActive"
      @clear="clearFilters"
      @create="openCreate"
    />

    <ClientesSkeleton v-if="isLoading" />

    <UAlert
      v-else-if="isError"
      role="alert"
      color="error"
      variant="subtle"
      icon="i-lucide-circle-alert"
      title="No se pudieron cargar los clientes"
      description="Revisa tu conexión e inténtalo de nuevo."
      :actions="[
        {
          label: 'Reintentar',
          icon: 'i-lucide-refresh-cw',
          color: 'neutral',
          variant: 'outline',
          onClick: () => load(),
        },
      ]"
    />

    <UEmpty
      v-else-if="isEmpty"
      icon="i-lucide-users"
      title="Aún no tienes clientes"
      description="Agrega tu primer cliente para poder emitirle facturas."
      :actions="[
        { label: 'Nuevo cliente', icon: 'i-lucide-plus', onClick: openCreate },
      ]"
    />

    <UEmpty
      v-else-if="hasNoMatches"
      icon="i-lucide-search"
      title="Ningún cliente coincide con la búsqueda"
      description="Prueba con otra razón social, documento o correo, o quita el filtro de provincia."
      :actions="[
        {
          label: 'Limpiar filtros',
          color: 'neutral',
          variant: 'outline',
          onClick: clearFilters,
        },
      ]"
    />

    <template v-else-if="showList">
      <p class="text-sm text-muted">
        {{ listCountText(filtered.length, clientes.length) }}
      </p>
      <ClientesTable
        :clientes="filtered"
        class="hidden md:block"
        @edit="openEdit"
      />
      <ClientesCards :clientes="filtered" class="md:hidden" @edit="openEdit" />
    </template>

    <ClienteFormModal v-model:open="modalOpen" :cliente="editing" />
  </div>
</template>
