<script setup lang="ts">
// One row of the lines editor (S1, S4, S9, S11). The name is free text with suggestions from the catalog:
// choosing one fills the row (ADR 0048), and the copy can still be edited (ADR 0156). A typed row shows
// Servicio/Bien (ADR 0152) and "Guardar en el catálogo al emitir" (ADR 0144). Presentational.
import type { Servicio } from '@ecf/shared'
import {
  discountAmountText,
  fieldsFromServicio,
  lineAmountText,
  moneyText,
  rateItems,
} from '../facturas/invoice-lines'
import type { LineForm } from '../facturas/invoice-lines'

const props = defineProps<{
  line: LineForm
  index: number
  servicios: Servicio[]
  discountsOn: boolean
  servicioStatus: string
}>()
// The row sends patches (only the fields that change); the section applies them to the latest row.
const emit = defineEmits<{ remove: []; patch: [fields: Partial<LineForm>] }>()

const rates = rateItems()
const itemTypes = [
  { label: 'Servicio', value: 'servicio' as const },
  { label: 'Bien', value: 'bien' as const },
]

// Each suggestion fills the row when chosen; the price helps to tell apart services with the same name (ADR 0128).
const suggestions = computed(() =>
  props.servicios.map((servicio) => ({
    label: servicio.name,
    suffix: `RD$${moneyText(servicio.unitPrice)}`,
    onSelect: () => emit('patch', fieldsFromServicio(servicio)),
  })),
)

const amount = computed(() => lineAmountText(props.line, props.discountsOn))
const discountAmount = computed(() =>
  discountAmountText(props.line, props.discountsOn),
)
const path = (field: string) => `lines.${props.index}.${field}`

function update<K extends keyof LineForm>(field: K, value: LineForm[K]) {
  emit('patch', { [field]: value })
}
</script>

<template>
  <tr class="border-b border-default align-top">
    <td class="py-2.5 pr-2">
      <div class="flex min-w-0 flex-col gap-1">
        <UFormField :name="path('name')">
          <UInputMenu
            :model-value="line.name"
            mode="autocomplete"
            value-key="label"
            :items="suggestions"
            :loading="servicioStatus === 'loading'"
            :content="{ hideWhenEmpty: true }"
            placeholder="Escribe o elige del catálogo"
            aria-label="Servicio"
            class="w-full"
            @update:model-value="(value: string) => update('name', value)"
          />
        </UFormField>
        <div
          v-if="line.serviceId === null"
          class="flex flex-wrap items-center gap-3"
        >
          <USelect
            :model-value="line.itemType"
            :items="itemTypes"
            size="xs"
            aria-label="Bien o servicio"
            @update:model-value="(value) => update('itemType', value)"
          />
          <UCheckbox
            :model-value="line.saveToCatalog"
            label="Guardar en el catálogo al emitir"
            size="sm"
            @update:model-value="
              (value) => update('saveToCatalog', value === true)
            "
          />
        </div>
      </div>
    </td>
    <td class="py-2.5 pr-2">
      <UFormField :name="path('quantity')">
        <UInput
          :model-value="line.quantityText"
          inputmode="decimal"
          aria-label="Cantidad"
          :ui="{ base: 'text-right tabular-nums' }"
          @update:model-value="(value) => update('quantityText', String(value))"
        />
      </UFormField>
    </td>
    <td class="py-2.5 pr-2">
      <UFormField :name="path('unitPrice')">
        <UInput
          :model-value="line.priceText"
          inputmode="decimal"
          placeholder="0.00"
          aria-label="Precio sin ITBIS"
          :ui="{ base: 'text-right tabular-nums' }"
          @update:model-value="(value) => update('priceText', String(value))"
        />
      </UFormField>
    </td>
    <td class="py-2.5 pr-2">
      <UFormField :name="path('itbisRate')">
        <USelect
          :model-value="line.itbisRate"
          :items="rates"
          placeholder="Tasa"
          aria-label="Tasa de ITBIS"
          class="w-full"
          @update:model-value="(value) => update('itbisRate', value)"
        />
      </UFormField>
    </td>
    <td v-if="discountsOn" class="py-2.5 pr-2">
      <UFormField :name="path('discount')">
        <UFieldGroup class="w-full">
          <UInput
            :model-value="line.discountText"
            inputmode="decimal"
            placeholder="0"
            aria-label="Descuento"
            :ui="{ base: 'text-right tabular-nums' }"
            @update:model-value="
              (value) => update('discountText', String(value))
            "
          />
          <UButton
            color="neutral"
            variant="subtle"
            :label="line.discountType === 'percent' ? '%' : '$'"
            aria-label="Descuento en porcentaje o monto"
            @click="
              update(
                'discountType',
                line.discountType === 'percent' ? 'amount' : 'percent',
              )
            "
          />
        </UFieldGroup>
      </UFormField>
      <p
        v-if="discountAmount"
        class="mt-1 text-right text-xs tabular-nums text-muted"
      >
        −{{ discountAmount }}
      </p>
    </td>
    <td class="py-2.5 pr-2 text-right">
      <span
        class="inline-flex h-8 items-center font-medium tabular-nums text-highlighted"
        >{{ amount }}</span
      >
    </td>
    <td class="py-2.5">
      <UButton
        color="neutral"
        variant="ghost"
        icon="i-lucide-trash-2"
        aria-label="Quitar línea"
        @click="emit('remove')"
      />
    </td>
  </tr>
</template>
