<script setup lang="ts">
// The list as a table, for wide screens (S11, ADR 0168). The whole row opens the invoice (ADR 0169): with
// `@select`, `UTable` makes each row focusable and answers to click, Enter and Space.
import type { TableColumn, TableRow } from '@nuxt/ui'
import type { InvoiceListItem } from '@ecf/shared'
import { dateText } from '../facturas/invoice-emitted'
import { buyerText, totalText } from '../facturas/invoice-list-view'

defineProps<{ facturas: InvoiceListItem[] }>()
const emit = defineEmits<{ open: [factura: InvoiceListItem] }>()

const columns: TableColumn<InvoiceListItem>[] = [
  { accessorKey: 'encf', header: 'e-NCF' },
  { accessorKey: 'issueDate', header: 'Fecha' },
  { accessorKey: 'buyerName', header: 'Cliente' },
  {
    accessorKey: 'total',
    header: 'Total',
    meta: { class: { th: 'text-right', td: 'text-right' } },
  },
  { accessorKey: 'status', header: 'Estado' },
  { id: 'open', header: 'Abrir', meta: { class: { td: 'w-px' } } },
]

function onSelect(_event: Event, row: TableRow<InvoiceListItem>) {
  emit('open', row.original)
}
</script>

<template>
  <UTable
    :data="facturas"
    :columns="columns"
    :ui="{ tr: 'data-[selectable=true]:cursor-pointer' }"
    class="rounded-lg border border-default"
    @select="onSelect"
  >
    <template #encf-cell="{ row }">
      <span class="font-medium tabular-nums text-highlighted">{{
        row.original.encf
      }}</span>
    </template>
    <template #issueDate-cell="{ row }">
      <span class="tabular-nums text-default">{{
        dateText(row.original.issueDate)
      }}</span>
    </template>
    <template #buyerName-cell="{ row }">
      <span class="block max-w-80 truncate text-default">{{
        buyerText(row.original)
      }}</span>
    </template>
    <template #total-cell="{ row }">
      <span class="font-medium tabular-nums text-highlighted">{{
        totalText(row.original.total)
      }}</span>
    </template>
    <template #status-cell="{ row }">
      <FacturaEstadoBadge :status="row.original.status" />
    </template>
    <template #open-header>
      <span class="sr-only">Abrir</span>
    </template>
    <template #open-cell="{ row }">
      <!-- A row is read by its content, so this text is how a screen reader says what Enter does. -->
      <span class="sr-only">Abrir factura {{ row.original.encf }}</span>
      <UIcon
        name="i-lucide-chevron-right"
        class="block size-5 text-muted"
        aria-hidden="true"
      />
    </template>
  </UTable>
</template>
