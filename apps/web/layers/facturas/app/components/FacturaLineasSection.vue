<script setup lang="ts">
// The lines of the invoice (S1, S4, S10): the "Aplicar descuentos" switch (ADR 0056), one row per line, and
// "Agregar línea" up to 100 (ADR 0143). Presentational: it only emits; the page owns the lines and applies
// every change to its own state, so two changes in a row (a catalog choice, then its name) both stay.
import { INVOICE_LINES_MAX } from '@ecf/shared'
import type { Servicio } from '@ecf/shared'
import type { LineForm } from '../facturas/invoice-lines'

const props = defineProps<{
  lines: LineForm[]
  discountsOn: boolean
  servicios: Servicio[]
  servicioStatus: string
}>()
const emit = defineEmits<{
  add: []
  remove: [key: string]
  patch: [key: string, fields: Partial<LineForm>]
  'update:discountsOn': [on: boolean]
}>()

const isFull = computed(() => props.lines.length >= INVOICE_LINES_MAX)
</script>

<template>
  <UCard as="section" aria-labelledby="sec-lineas">
    <div class="flex flex-col gap-4">
      <div class="flex items-center gap-3">
        <h2
          id="sec-lineas"
          class="flex-1 text-base font-semibold text-highlighted"
        >
          Líneas
        </h2>
        <USwitch
          :model-value="discountsOn"
          label="Aplicar descuentos"
          @update:model-value="(on) => emit('update:discountsOn', on)"
        />
      </div>

      <UFormField name="lines">
        <div class="overflow-x-auto">
          <!-- Column widths follow the approved design: the name takes the rest. -->
          <table
            class="w-full min-w-xl border-collapse text-sm"
            aria-label="Líneas de la factura"
          >
            <thead>
              <tr
                class="border-b border-default text-left text-xs font-semibold text-muted"
              >
                <th scope="col" class="min-w-44 pr-2 pb-2">Servicio</th>
                <th scope="col" class="w-16 pr-2 pb-2 text-right">Cant.</th>
                <th scope="col" class="w-28 pr-2 pb-2 text-right">
                  Precio sin ITBIS
                </th>
                <th scope="col" class="w-24 pr-2 pb-2">ITBIS</th>
                <th
                  v-if="discountsOn"
                  scope="col"
                  class="w-28 pr-2 pb-2 text-right"
                >
                  Descuento
                </th>
                <th scope="col" class="w-28 pr-2 pb-2 text-right">Monto</th>
                <th scope="col" class="w-10 pb-2">
                  <span class="sr-only">Acciones</span>
                </th>
              </tr>
            </thead>
            <tbody>
              <FacturaLineaRow
                v-for="(line, index) in lines"
                :key="line.key"
                :line="line"
                :index="index"
                :servicios="servicios"
                :servicio-status="servicioStatus"
                :discounts-on="discountsOn"
                @patch="(fields) => emit('patch', line.key, fields)"
                @remove="emit('remove', line.key)"
              />
            </tbody>
          </table>
        </div>
      </UFormField>

      <div class="flex items-center gap-3">
        <UButton
          color="neutral"
          variant="outline"
          icon="i-lucide-plus"
          label="Agregar línea"
          :disabled="isFull"
          @click="emit('add')"
        />
        <span class="text-xs text-muted tabular-nums"
          >{{ lines.length }} de {{ INVOICE_LINES_MAX }} líneas</span
        >
      </div>
      <p class="text-xs text-muted">
        Escribe un servicio nuevo o elige uno del catálogo. Los precios van sin
        ITBIS. La cantidad admite hasta 2 decimales.
      </p>
    </div>
  </UCard>
</template>
