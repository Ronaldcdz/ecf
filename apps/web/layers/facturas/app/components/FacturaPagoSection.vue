<script setup lang="ts">
// Payment (S4; ADR 0050): payment type, one optional method, and the due date only on credit
// (Formato fields 9, 10 and 12, p. 8). Gratuito and gift certificates appear only on 32.
import { parseDate } from '@internationalized/date'
import type { CalendarDate } from '@internationalized/date'
import type {
  ECfTypeCode,
  PaymentMethodCode,
  PaymentTypeCode,
} from '@ecf/shared'
import {
  paymentMethodItems,
  paymentTypeOptions,
} from '../facturas/invoice-form'

const props = defineProps<{ type: ECfTypeCode }>()
const paymentType = defineModel<PaymentTypeCode>('paymentType', {
  required: true,
})
const paymentMethod = defineModel<PaymentMethodCode | null>('paymentMethod', {
  required: true,
})
const paymentDueDate = defineModel<string | null>('paymentDueDate', {
  required: true,
})

const options = computed(() => paymentTypeOptions(props.type))
// The method is optional: "Sin especificar" (0 in the list) sends null, so the user can clear it.
// Looking the value up in the typed list gives a PaymentMethodCode with no cast.
const NO_METHOD = 0
const codes = computed(() => paymentMethodItems(props.type))
const methods = computed(() => [
  { label: 'Sin especificar', value: NO_METHOD },
  ...codes.value,
])
const method = computed<number>({
  get: () => paymentMethod.value ?? NO_METHOD,
  set: (value) => {
    paymentMethod.value =
      codes.value.find((m) => m.value === value)?.value ?? null
  },
})
const inputDate = useTemplateRef('inputDate')

const dueDate = computed<CalendarDate | undefined>({
  get: () => {
    try {
      return paymentDueDate.value ? parseDate(paymentDueDate.value) : undefined
    } catch {
      return undefined
    }
  },
  set: (value) => {
    paymentDueDate.value = value ? value.toString() : null
  },
})
</script>

<template>
  <UCard as="section" aria-labelledby="sec-pago">
    <div class="flex flex-col gap-4">
      <h2 id="sec-pago" class="text-base font-semibold text-highlighted">
        Pago
      </h2>

      <UFormField name="paymentType">
        <div
          role="group"
          aria-label="Tipo de pago"
          class="grid grid-flow-col auto-cols-fr gap-1 rounded-lg bg-elevated p-1"
        >
          <UButton
            v-for="option in options"
            :key="option.value"
            :label="option.label"
            :aria-pressed="paymentType === option.value"
            :color="paymentType === option.value ? 'primary' : 'neutral'"
            :variant="paymentType === option.value ? 'solid' : 'ghost'"
            block
            @click="paymentType = option.value"
          />
        </div>
      </UFormField>

      <div class="grid gap-4 sm:grid-cols-2">
        <UFormField name="paymentMethod">
          <template #label>
            Forma de pago <span class="font-normal text-muted">(opcional)</span>
          </template>
          <USelect v-model="method" :items="methods" class="w-full" />
        </UFormField>

        <UFormField
          v-if="paymentType === 2"
          name="paymentDueDate"
          label="Fecha límite de pago"
          required
        >
          <UInputDate ref="inputDate" v-model="dueDate" class="w-full">
            <template #trailing>
              <UPopover :reference="inputDate?.inputsRef[3]?.$el">
                <UButton
                  color="neutral"
                  variant="link"
                  size="sm"
                  icon="i-lucide-calendar"
                  aria-label="Abrir calendario"
                  class="px-0"
                />
                <template #content>
                  <UCalendar v-model="dueDate" class="p-2" />
                </template>
              </UPopover>
            </template>
          </UInputDate>
        </UFormField>
      </div>
    </div>
  </UCard>
</template>
