<script setup lang="ts">
// Search, provincia filter and "Nuevo cliente" (design T2, ADR 0089, 0103, 0105). It only
// shows and reports: the page owns the values and the filtering.
import { filterProvinceItems, provinceItems } from '../clientes/clientes-view'

defineProps<{ filtersActive: boolean }>()
const emit = defineEmits<{ clear: []; create: [] }>()

const search = defineModel<string>('search', { required: true })
const province = defineModel<string>('province', { required: true })

// The search box inside the provincia list. `ignore-filter` turns off the list's own filter,
// which cares about accents and would hide "Todas las provincias"; `filterProvinceItems` does it.
const provinceSearch = ref('')
const items = computed(() => filterProvinceItems(provinceSearch.value))

// The button is named by its label and its current value, like the approved design:
// "Filtrar por provincia Todas las provincias", so a screen reader says what is selected.
const allItems = provinceItems()
const selectedLabel = computed(
  () =>
    allItems.find((item) => item.value === province.value)?.label ??
    allItems[0]!.label,
)

// The design has a shorter placeholder on phones (ADR 0105). A placeholder cannot change with
// CSS, so the toolbar reads the screen width once the page is in the browser.
const isWide = ref(false)
onMounted(() => {
  isWide.value = window.matchMedia('(min-width: 768px)').matches
})
const searchPlaceholder = computed(() =>
  isWide.value
    ? 'Buscar por razón social, documento o correo'
    : 'Razón social, documento o correo',
)
</script>

<template>
  <div class="flex flex-wrap items-center gap-3">
    <UInput
      v-model="search"
      type="search"
      icon="i-lucide-search"
      :placeholder="searchPlaceholder"
      aria-label="Buscar clientes"
      class="w-full md:max-w-md md:flex-1 md:basis-80"
    />
    <span id="clientes-provincia-label" class="sr-only"
      >Filtrar por provincia</span
    >
    <USelectMenu
      v-model="province"
      v-model:search-term="provinceSearch"
      :items="items"
      ignore-filter
      value-key="value"
      icon="i-lucide-map-pin"
      aria-labelledby="clientes-provincia-label clientes-provincia-value"
      :search-input="{ placeholder: 'Buscar provincia' }"
      class="min-w-0 flex-1 md:w-60 md:flex-none"
    >
      <span id="clientes-provincia-value" class="truncate">{{
        selectedLabel
      }}</span>
    </USelectMenu>
    <UButton
      v-if="filtersActive"
      label="Limpiar filtros"
      variant="link"
      @click="emit('clear')"
    />
    <div class="hidden flex-1 md:block" />
    <!-- "Nuevo" on phones and "Nuevo cliente" from md up, like the design. -->
    <UButton icon="i-lucide-plus" @click="emit('create')">
      <span class="md:hidden">Nuevo</span>
      <span class="hidden md:inline">Nuevo cliente</span>
    </UButton>
  </div>
</template>
