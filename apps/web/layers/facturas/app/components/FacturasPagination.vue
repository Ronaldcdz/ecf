<script setup lang="ts">
// The footer of the list (S5, ADR 0177): "Mostrando 1–10 de 25" with numbered pages on wide screens;
// previous, "Página 1 de 3" and next on phones. The page owns the page number, which lives in the URL.
import { INVOICES_PAGE_SIZE } from '@ecf/shared'
import { rangeText } from '../facturas/invoice-list-view'

defineProps<{
  /** Numbered pages, or the short version for phones. */
  wide: boolean
  page: number
  pageCount: number
  total: number
}>()
const emit = defineEmits<{ change: [page: number] }>()
</script>

<template>
  <div>
    <div v-if="wide" class="flex items-center justify-between gap-4">
      <p class="text-sm text-muted">{{ rangeText(page, total) }}</p>
      <!-- `showControls` brings first and last too; the design only has previous and next. -->
      <UPagination
        :page="page"
        :total="total"
        :items-per-page="INVOICES_PAGE_SIZE"
        :ui="{ first: 'hidden', last: 'hidden' }"
        aria-label="Paginación"
        @update:page="emit('change', $event)"
      />
    </div>

    <nav
      v-else
      aria-label="Paginación"
      class="flex items-center justify-between gap-2"
    >
      <UButton
        icon="i-lucide-chevron-left"
        color="neutral"
        variant="outline"
        size="xl"
        aria-label="Página anterior"
        :disabled="page <= 1"
        @click="emit('change', page - 1)"
      />
      <p class="text-sm">Página {{ page }} de {{ pageCount }}</p>
      <UButton
        icon="i-lucide-chevron-right"
        color="neutral"
        variant="outline"
        size="xl"
        aria-label="Página siguiente"
        :disabled="page >= pageCount"
        @click="emit('change', page + 1)"
      />
    </nav>
  </div>
</template>
