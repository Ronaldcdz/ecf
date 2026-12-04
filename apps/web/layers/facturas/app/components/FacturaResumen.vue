<script setup lang="ts">
// The totals panel (S2, S7; ADR 0051): taxed amount and ITBIS of each rate, the exempt amount and the total,
// computed with the shared functions (ADR 0138). The page puts "Emitir factura" in the slot.
import { fromCents } from '@ecf/shared'
import type { InvoiceTotals } from '@ecf/shared'
import { moneyText, summaryRows } from '../facturas/invoice-lines'

const props = defineProps<{ totals: InvoiceTotals }>()

const rows = computed(() => summaryRows(props.totals))
const total = computed(() => moneyText(fromCents(props.totals.totalCents)))
</script>

<template>
  <UCard as="aside" aria-labelledby="sec-resumen" class="lg:sticky lg:top-6">
    <div class="flex flex-col gap-4">
      <h2 id="sec-resumen" class="text-base font-semibold text-highlighted">
        Resumen
      </h2>
      <dl class="flex flex-col gap-2 text-sm">
        <div
          v-for="row in rows"
          :key="row.label"
          class="flex justify-between gap-3"
        >
          <dt class="text-muted">{{ row.label }}</dt>
          <dd class="tabular-nums text-default">{{ row.value }}</dd>
        </div>
      </dl>
      <USeparator />
      <div class="flex items-baseline justify-between gap-3">
        <span class="font-semibold text-highlighted">Total</span>
        <span class="text-xl font-semibold tabular-nums text-highlighted"
          >RD$ {{ total }}</span
        >
      </div>
      <slot />
      <p class="flex gap-2 text-xs text-muted">
        <UIcon
          name="i-lucide-info"
          class="size-4 shrink-0"
          aria-hidden="true"
        />
        El número de comprobante (e-NCF) aparece cuando el proveedor confirma la
        emisión.
      </p>
    </div>
  </UCard>
</template>
