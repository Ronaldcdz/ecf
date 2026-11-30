<script setup lang="ts">
// The list as cards, for phones: one card per client, and the whole card opens the edit
// form (ADR 0105). Each card is a button named "Editar <razón social>".
import type { Cliente } from '@ecf/shared'
import {
  documentText,
  documentTypeLabel,
  provinceName,
} from '../clientes/clientes-view'

defineProps<{ clientes: Cliente[] }>()
const emit = defineEmits<{ edit: [cliente: Cliente] }>()
</script>

<template>
  <ul class="flex flex-col gap-2">
    <li v-for="cliente in clientes" :key="cliente.id">
      <button
        type="button"
        :aria-label="`Editar ${cliente.businessName}`"
        class="flex w-full items-center gap-3 rounded-lg border border-default bg-default p-3 ps-4 text-left"
        @click="emit('edit', cliente)"
      >
        <span class="flex min-w-0 flex-1 flex-col gap-1">
          <span class="truncate text-base font-semibold text-highlighted">{{
            cliente.businessName
          }}</span>
          <span class="flex items-center gap-2 text-sm">
            <span class="tabular-nums">{{ documentText(cliente) }}</span>
            <UBadge
              :label="documentTypeLabel(cliente.documentType)"
              color="neutral"
              variant="subtle"
              size="sm"
            />
          </span>
          <span class="text-sm text-muted">{{
            provinceName(cliente.province) ?? '—'
          }}</span>
        </span>
        <UIcon
          name="i-lucide-chevron-right"
          class="size-5 shrink-0 text-muted"
        />
      </button>
    </li>
  </ul>
</template>
