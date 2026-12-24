<script setup lang="ts">
// Type, issue date and income type (S4, S8; ADRs 0047, 0054, 0058, 0140, 0141). Presentational: the page
// owns the values. The schema shows "La fecha no puede ser posterior a hoy." for a typed future date.
import { parseDate } from '@internationalized/date'
import type { CalendarDate } from '@internationalized/date'
import type { ECfTypeCode, IncomeTypeCode } from '@ecf/shared'
import { incomeTypeItems, typeItems } from '../facturas/invoice-form'

const props = defineProps<{ type: ECfTypeCode; today: string }>()
const emit = defineEmits<{ 'update:type': [type: ECfTypeCode] }>()
const issueDate = defineModel<string>('issueDate', { required: true })
const incomeType = defineModel<IncomeTypeCode>('incomeType', { required: true })

const types = typeItems()
const incomes = incomeTypeItems()
const maxDate = computed(() => parseDate(props.today))
const inputDate = useTemplateRef('inputDate')

// The input and the calendar work with CalendarDate; the form keeps YYYY-MM-DD, as the schema expects.
const date = computed<CalendarDate | undefined>({
  get: () => {
    try {
      return issueDate.value ? parseDate(issueDate.value) : undefined
    } catch {
      return undefined
    }
  },
  set: (value) => {
    issueDate.value = value ? value.toString() : ''
  },
})
</script>

<template>
  <UCard as="section" aria-labelledby="sec-tipo">
    <div class="flex flex-col gap-4">
      <UFormField name="type">
        <template #label>
          <h2 id="sec-tipo" class="text-base font-semibold text-highlighted">
            Tipo de comprobante
          </h2>
        </template>
        <USelect
          :model-value="type"
          :items="types"
          aria-labelledby="sec-tipo"
          class="w-full"
          size="lg"
          @update:model-value="(value) => emit('update:type', value)"
        />
      </UFormField>

      <div class="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <UFormField
          name="issueDate"
          label="Fecha de emisión"
          help="Hoy por defecto. Puedes elegir un día anterior."
        >
          <UInputDate ref="inputDate" v-model="date" class="w-full">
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
                  <UCalendar v-model="date" :max-value="maxDate" class="p-2" />
                </template>
              </UPopover>
            </template>
          </UInputDate>
        </UFormField>

        <UFormField name="incomeType" label="Tipo de ingreso">
          <USelect v-model="incomeType" :items="incomes" class="w-full" />
        </UFormField>
      </div>
    </div>
  </UCard>
</template>
