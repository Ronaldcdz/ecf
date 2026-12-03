<script setup lang="ts">
// The list as cards, for phones (ADR 0135): name and price on top, type and "ITBIS <tasa>"
// below. The whole card opens the edit form and is a button named "Editar <nombre>".
import type { Servicio } from '@ecf/shared'
import {
  itemTypeLabel,
  priceText,
  rateLabel,
} from '../servicios/servicios-view'

defineProps<{ servicios: Servicio[] }>()
const emit = defineEmits<{ edit: [servicio: Servicio] }>()
</script>

<template>
  <ul class="flex flex-col gap-2">
    <li v-for="servicio in servicios" :key="servicio.id">
      <button
        type="button"
        :aria-label="`Editar ${servicio.name}`"
        class="flex w-full items-center gap-3 rounded-lg border border-default bg-default p-3 ps-4 text-left"
        @click="emit('edit', servicio)"
      >
        <span class="flex min-w-0 flex-1 flex-col gap-1">
          <span class="flex items-baseline gap-2">
            <span
              class="min-w-0 flex-1 truncate text-base font-semibold text-highlighted"
              >{{ servicio.name }}</span
            >
            <span
              class="shrink-0 text-sm font-medium tabular-nums text-highlighted"
              >{{ priceText(servicio.unitPrice) }}</span
            >
          </span>
          <span class="flex items-center gap-2 text-sm">
            <span>{{ itemTypeLabel(servicio.itemType) }}</span>
            <UBadge
              :label="`ITBIS ${rateLabel(servicio.itbisRate)}`"
              color="neutral"
              variant="subtle"
              size="sm"
            />
          </span>
        </span>
        <UIcon
          name="i-lucide-chevron-right"
          class="size-5 shrink-0 text-muted"
        />
      </button>
    </li>
  </ul>
</template>
