<script setup lang="ts">
// "Nueva factura" (S1–S4, S8; ADR 0154). Container component: it owns the header and the lines, loads the
// clients and the catalog through `useClientes` and `useServicios` (ADR 0153), validates with
// `invoiceInputSchema` and computes the totals with the shared functions (ADR 0138). The sections are
// presentational. "Emitir" comes in T9.
import {
  INVOICE_LINES_MAX,
  invoiceInputSchema,
  invoiceTotals,
  todayInSantoDomingo,
} from '@ecf/shared'
import type { ECfTypeCode } from '@ecf/shared'
import { emptyInvoiceForm, withType } from '../../facturas/invoice-form'
import type { InvoiceFormState } from '../../facturas/invoice-form'
import {
  countedLines,
  emptyLine,
  linesWithoutDiscounts,
  toInvoiceLines,
} from '../../facturas/invoice-lines'
import type { LineForm } from '../../facturas/invoice-lines'

definePageMeta({
  title: 'Nueva factura',
  parent: { label: 'Facturas', to: '/facturas' },
})
useHead({ title: 'Nueva factura' })

const today = todayInSantoDomingo()
const header = reactive<InvoiceFormState>(emptyInvoiceForm(today))
// A new invoice starts with one empty line, ready to fill.
const lines = ref<LineForm[]>([emptyLine(crypto.randomUUID())])
const discountsOn = ref(false)

// What the schema validates: the header plus the lines turned into numbers.
const payload = computed(() => ({
  ...header,
  lines: toInvoiceLines(lines.value, discountsOn.value),
}))
const totals = computed(() =>
  invoiceTotals(countedLines(lines.value, discountsOn.value)),
)

const { clientes, status: clientesStatus, load: loadClientes } = useClientes()
const {
  servicios,
  status: serviciosStatus,
  load: loadServicios,
} = useServicios()
// Each list loads once for the whole app (ADR 0088): coming back keeps it.
onMounted(() => {
  if (clientesStatus.value === 'idle') void loadClientes()
  if (serviciosStatus.value === 'idle') void loadServicios()
})

function onTypeChange(type: ECfTypeCode) {
  Object.assign(header, withType(header, type))
}

// The line changes, applied here to the page's own state (the sections only emit).
function addLine() {
  if (lines.value.length >= INVOICE_LINES_MAX) return
  lines.value = [...lines.value, emptyLine(crypto.randomUUID())]
}

function removeLine(key: string) {
  lines.value = lines.value.filter((line) => line.key !== key)
}

function patchLine(key: string, fields: Partial<LineForm>) {
  lines.value = lines.value.map((line) =>
    line.key === key ? { ...line, ...fields } : line,
  )
}

// Turning "Aplicar descuentos" off erases every discount (ADR 0155).
function setDiscounts(on: boolean) {
  discountsOn.value = on
  if (!on) lines.value = linesWithoutDiscounts(lines.value)
}
</script>

<template>
  <div class="flex flex-col gap-6 p-4 md:p-6 lg:flex-row lg:items-start">
    <UForm
      :schema="invoiceInputSchema"
      :state="payload"
      :validate-on="['change', 'blur']"
      aria-label="Nueva factura"
      class="flex min-w-0 flex-1 flex-col gap-4"
    >
      <FacturaTipoSection
        v-model:issue-date="header.issueDate"
        v-model:income-type="header.incomeType"
        :type="header.type"
        :today="today"
        @update:type="onTypeChange"
      />
      <FacturaClienteSection
        v-model:cliente-id="header.clienteId"
        :type="header.type"
        :clientes="clientes"
        :status="clientesStatus"
        @retry="loadClientes"
      />
      <FacturaLineasSection
        :lines="lines"
        :discounts-on="discountsOn"
        :servicios="servicios"
        :servicio-status="serviciosStatus"
        @add="addLine"
        @remove="removeLine"
        @patch="patchLine"
        @update:discounts-on="setDiscounts"
      />
      <FacturaPagoSection
        v-model:payment-type="header.paymentType"
        v-model:payment-method="header.paymentMethod"
        v-model:payment-due-date="header.paymentDueDate"
        :type="header.type"
      />
    </UForm>

    <FacturaResumen :totals="totals" class="w-full lg:w-80 lg:shrink-0" />
  </div>
</template>
