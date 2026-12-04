<script setup lang="ts">
// The services list (S1, S12, S14). Container component: it owns the search, asks
// `useServicios` for the data and chooses which state to show. The pieces it shows are
// presentational (ServiciosToolbar, ServiciosTable, ServiciosCards, ServiciosSkeleton).
import type { Servicio } from '@ecf/shared'
import { filterServicios, listCountText } from '../servicios/servicios-view'

definePageMeta({ title: 'Servicios' })
useHead({ title: 'Servicios' })

const { servicios, status, load } = useServicios()

const search = ref('')
const filtered = computed(() => filterServicios(servicios.value, search.value))

// "idle" is the moment before the first request: the page shows the skeleton, not an empty list.
const isLoading = computed(
  () => status.value === 'idle' || status.value === 'loading',
)
const isError = computed(() => status.value === 'error')
const isEmpty = computed(
  () => status.value === 'success' && servicios.value.length === 0,
)
const hasNoMatches = computed(
  () =>
    status.value === 'success' &&
    servicios.value.length > 0 &&
    filtered.value.length === 0,
)
const showList = computed(
  () => status.value === 'success' && filtered.value.length > 0,
)

// The list loads once, as in clientes (ADR 0088): coming back to the page keeps the services.
onMounted(() => {
  if (status.value === 'idle') void load()
})

// The create/edit modal (S9, ADR 0125): the page keeps whether it is open and what it edits.
const modalOpen = ref(false)
const editing = ref<Servicio>()

function openCreate() {
  editing.value = undefined
  modalOpen.value = true
}

function openEdit(servicio: Servicio) {
  editing.value = servicio
  modalOpen.value = true
}

function clearSearch() {
  search.value = ''
}
</script>

<template>
  <div class="flex flex-col gap-4 p-4 md:p-6">
    <ServiciosToolbar
      v-if="!isEmpty"
      v-model:search="search"
      @create="openCreate"
    />

    <ServiciosSkeleton v-if="isLoading" />

    <UAlert
      v-else-if="isError"
      role="alert"
      color="error"
      variant="subtle"
      icon="i-lucide-circle-alert"
      title="No se pudieron cargar los servicios"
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
      icon="i-lucide-briefcase-business"
      title="Aún no tienes servicios"
      description="Agrega tu primer servicio con su precio y tasa de ITBIS para usarlo en tus facturas."
      :actions="[
        { label: 'Nuevo servicio', icon: 'i-lucide-plus', onClick: openCreate },
      ]"
    />

    <UEmpty
      v-else-if="hasNoMatches"
      icon="i-lucide-search"
      title="Ningún servicio coincide con la búsqueda"
      description="Prueba con otro nombre o con una palabra de la descripción."
      :actions="[
        {
          label: 'Limpiar búsqueda',
          color: 'neutral',
          variant: 'outline',
          onClick: clearSearch,
        },
      ]"
    />

    <template v-else-if="showList">
      <p class="text-sm text-muted">
        {{ listCountText(filtered.length, servicios.length) }}
      </p>
      <ServiciosTable
        :servicios="filtered"
        class="hidden md:block"
        @edit="openEdit"
      />
      <ServiciosCards
        :servicios="filtered"
        class="md:hidden"
        @edit="openEdit"
      />
    </template>

    <ServicioFormModal v-model:open="modalOpen" :servicio="editing" />
  </div>
</template>
