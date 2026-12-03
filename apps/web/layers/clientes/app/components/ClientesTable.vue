<script setup lang="ts">
// The list as a table, for wide screens (ADR 0099, design T2).
import type { TableColumn } from '@nuxt/ui'
import type { Cliente } from '@ecf/shared'
import {
  documentText,
  documentTypeLabel,
  provinceName,
} from '../clientes/clientes-view'

defineProps<{ clientes: Cliente[] }>()
const emit = defineEmits<{ edit: [cliente: Cliente] }>()

const columns: TableColumn<Cliente>[] = [
  { accessorKey: 'businessName', header: 'Razón social' },
  { accessorKey: 'documentNumber', header: 'Documento' },
  { accessorKey: 'email', header: 'Correo' },
  { accessorKey: 'province', header: 'Provincia' },
  { id: 'actions', header: 'Acciones' },
]
</script>

<template>
  <UTable
    :data="clientes"
    :columns="columns"
    class="rounded-lg border border-default"
  >
    <template #businessName-cell="{ row }">
      <span class="font-medium text-highlighted">{{
        row.original.businessName
      }}</span>
    </template>
    <template #documentNumber-cell="{ row }">
      <span class="whitespace-nowrap">
        <span class="tabular-nums">{{ documentText(row.original) }}</span>
        <UBadge
          :label="documentTypeLabel(row.original.documentType)"
          color="neutral"
          variant="subtle"
          size="sm"
          class="ms-2"
        />
      </span>
    </template>
    <template #email-cell="{ row }">
      <span :class="row.original.email ? 'text-default' : 'text-muted'">{{
        row.original.email ?? '—'
      }}</span>
    </template>
    <template #province-cell="{ row }">
      <span :class="row.original.province ? 'text-default' : 'text-muted'">{{
        provinceName(row.original.province) ?? '—'
      }}</span>
    </template>
    <template #actions-header>
      <span class="sr-only">Acciones</span>
    </template>
    <template #actions-cell="{ row }">
      <div class="text-right">
        <UButton
          label="Editar"
          icon="i-lucide-pencil"
          variant="ghost"
          :aria-label="`Editar ${row.original.businessName}`"
          @click="emit('edit', row.original)"
        />
      </div>
    </template>
  </UTable>
</template>
