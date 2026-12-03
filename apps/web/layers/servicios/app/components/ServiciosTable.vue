<script setup lang="ts">
// The list as a table, for wide screens (S12, design T2): the description goes as a gray second
// line under the name (ADR 0134) and the price is right aligned, without ITBIS (ADR 0133).
import type { TableColumn } from '@nuxt/ui'
import type { Servicio } from '@ecf/shared'
import {
  descriptionText,
  itemTypeLabel,
  priceText,
  rateLabel,
} from '../servicios/servicios-view'

defineProps<{ servicios: Servicio[] }>()
const emit = defineEmits<{ edit: [servicio: Servicio] }>()

const columns: TableColumn<Servicio>[] = [
  { accessorKey: 'name', header: 'Nombre' },
  { accessorKey: 'itemType', header: 'Bien o servicio' },
  {
    accessorKey: 'unitPrice',
    header: 'Precio sin ITBIS',
    meta: { class: { th: 'text-right', td: 'text-right' } },
  },
  { accessorKey: 'itbisRate', header: 'Tasa de ITBIS' },
  { id: 'actions', header: 'Acciones' },
]
</script>

<template>
  <UTable
    :data="servicios"
    :columns="columns"
    class="rounded-lg border border-default"
  >
    <template #name-cell="{ row }">
      <span class="block max-w-90">
        <span
          data-testid="servicio-name"
          class="block font-medium text-highlighted"
          >{{ row.original.name }}</span
        >
        <span class="block truncate text-sm text-muted">{{
          descriptionText(row.original.description)
        }}</span>
      </span>
    </template>
    <template #itemType-cell="{ row }">
      {{ itemTypeLabel(row.original.itemType) }}
    </template>
    <template #unitPrice-cell="{ row }">
      <span class="whitespace-nowrap tabular-nums text-highlighted">{{
        priceText(row.original.unitPrice)
      }}</span>
    </template>
    <template #itbisRate-cell="{ row }">
      <UBadge
        :label="rateLabel(row.original.itbisRate)"
        color="neutral"
        variant="subtle"
        size="sm"
      />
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
          :aria-label="`Editar ${row.original.name}`"
          @click="emit('edit', row.original)"
        />
      </div>
    </template>
  </UTable>
</template>
