<script setup lang="ts">
// The list as cards, for phones (S12, ADR 0170): client and total on top; e-NCF, date and estado below.
// A card only navigates, so it is a real link, not a button.
import type { InvoiceListItem } from '@ecf/shared'
import { dateText } from '../facturas/invoice-emitted'
import { buyerText, totalText } from '../facturas/invoice-list-view'

defineProps<{ facturas: InvoiceListItem[] }>()
</script>

<template>
  <ul class="flex flex-col gap-2">
    <li v-for="factura in facturas" :key="factura.id">
      <NuxtLink
        :to="`/facturas/${factura.id}`"
        class="flex w-full items-center gap-3 rounded-lg border border-default bg-default p-3 ps-4 outline-primary/25 focus-visible:outline-3"
      >
        <span class="sr-only">Abrir factura</span>
        <span class="flex min-w-0 flex-1 flex-col gap-1.5">
          <span class="flex items-baseline gap-2">
            <span
              class="min-w-0 flex-1 truncate text-base font-semibold text-highlighted"
              >{{ buyerText(factura) }}</span
            >
            <span
              class="shrink-0 text-base font-semibold tabular-nums text-highlighted"
              >{{ totalText(factura.total) }}</span
            >
          </span>
          <!-- Wraps on narrow phones: "Aceptado condicional" is long. -->
          <span
            class="flex flex-wrap items-center gap-x-2 gap-y-1 text-sm tabular-nums"
          >
            <span>{{ factura.encf }}</span>
            <span aria-hidden="true" class="text-muted">·</span>
            <span>{{ dateText(factura.issueDate) }}</span>
            <FacturaEstadoBadge :status="factura.status" class="ms-auto" />
          </span>
        </span>
        <UIcon
          name="i-lucide-chevron-right"
          class="size-5 shrink-0 text-muted"
          aria-hidden="true"
        />
      </NuxtLink>
    </li>
  </ul>
</template>
