<script setup lang="ts">
// The search and "Nuevo servicio" (design T2, ADR 0130). It only shows and reports: the page
// owns the search and the filtering. No filters in this story (S12).
const emit = defineEmits<{ create: [] }>()

const search = defineModel<string>('search', { required: true })

// The design has a shorter placeholder on phones (ADR 0135). A placeholder cannot change with
// CSS, so the toolbar reads the screen width once the page is in the browser, as in clientes.
const isWide = ref(false)
onMounted(() => {
  isWide.value = window.matchMedia('(min-width: 768px)').matches
})
const searchPlaceholder = computed(() =>
  isWide.value ? 'Buscar por nombre o descripción' : 'Nombre o descripción',
)
</script>

<template>
  <div class="flex items-center gap-3">
    <UInput
      v-model="search"
      type="search"
      icon="i-lucide-search"
      :placeholder="searchPlaceholder"
      aria-label="Buscar servicios"
      class="min-w-0 flex-1 md:max-w-md md:basis-80"
    />
    <div class="hidden flex-1 md:block" />
    <!-- "Nuevo" on phones and "Nuevo servicio" from md up, like the design. -->
    <UButton icon="i-lucide-plus" @click="emit('create')">
      <span class="md:hidden">Nuevo</span>
      <span class="hidden md:inline">Nuevo servicio</span>
    </UButton>
  </div>
</template>
