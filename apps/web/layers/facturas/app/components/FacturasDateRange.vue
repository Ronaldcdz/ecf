<script setup lang="ts">
// The "Personalizado" range of the fecha de emisión filter (S7; ADR 0175): a calendar, and under it the range
// it marks. Presentational: it emits the dates once both ends are chosen, and the page puts them in the URL.
import { parseDate } from '@internationalized/date'
import type { DateValue } from '@internationalized/date'
import { dateText } from '../facturas/invoice-emitted'
import type { FilterChange } from '../facturas/invoice-list-query'

const props = defineProps<{
  from: string | null
  to: string | null
  today: string
}>()
const emit = defineEmits<{ change: [change: FilterChange] }>()

interface Range {
  start: DateValue | undefined
  end: DateValue | undefined
}

// A URL edited by hand may bring a date that is not one; the calendar then starts empty.
function asDate(value: string | null): DateValue | undefined {
  try {
    return value ? parseDate(value) : undefined
  } catch {
    return undefined
  }
}

// A local copy: after the first click the range has a start and no end yet, which the URL cannot hold.
// `shallowRef`: a deep `ref` would unwrap the date classes and lose their type.
const range = shallowRef<Range>({ start: undefined, end: undefined })
watch(
  () => [props.from, props.to],
  () => {
    range.value = { start: asDate(props.from), end: asDate(props.to) }
  },
  { immediate: true },
)

function choose(value: Range | null | undefined) {
  range.value = value ?? { start: undefined, end: undefined }
  if (value?.start && value.end)
    emit('change', {
      from: value.start.toString(),
      to: value.end.toString(),
    })
}

// No invoice is dated after today (ADR 0141), so later days cannot be chosen.
const maxDate = computed(() => parseDate(props.today))
const rangeText = computed(() =>
  props.from && props.to
    ? `Del ${dateText(props.from)} al ${dateText(props.to)}`
    : null,
)
</script>

<template>
  <div class="flex flex-col gap-2">
    <UCalendar
      :model-value="range"
      range
      :max-value="maxDate"
      class="p-2"
      @update:model-value="choose"
    />
    <p v-if="rangeText" class="px-2 text-center text-sm text-muted">
      {{ rangeText }}
    </p>
  </div>
</template>
