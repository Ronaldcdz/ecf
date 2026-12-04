<script setup lang="ts">
// "Nueva factura" (S1, S3, S4, S8; ADR 0154). Container component: it owns the form values, loads the
// clients through `useClientes` (ADR 0153) and validates with `invoiceInputSchema`. The sections are
// presentational. The lines editor and the totals panel come in T8; "Emitir" in T9.
import { invoiceInputSchema, todayInSantoDomingo } from '@ecf/shared'
import type { ECfTypeCode } from '@ecf/shared'
import { emptyInvoiceForm, withType } from '../../facturas/invoice-form'
import type { InvoiceFormState } from '../../facturas/invoice-form'

definePageMeta({
  title: 'Nueva factura',
  parent: { label: 'Facturas', to: '/facturas' },
})
useHead({ title: 'Nueva factura' })

const today = todayInSantoDomingo()
const state = reactive<InvoiceFormState>(emptyInvoiceForm(today))

const { clientes, status: clientesStatus, load: loadClientes } = useClientes()
// The list loads once for the whole app (ADR 0088): coming back keeps it.
onMounted(() => {
  if (clientesStatus.value === 'idle') void loadClientes()
})

function onTypeChange(type: ECfTypeCode) {
  Object.assign(state, withType(state, type))
}
</script>

<template>
  <div class="p-4 md:p-6">
    <UForm
      :schema="invoiceInputSchema"
      :state="state"
      :validate-on="['change', 'blur']"
      aria-label="Nueva factura"
      class="flex max-w-3xl flex-col gap-4"
    >
      <FacturaTipoSection
        v-model:issue-date="state.issueDate"
        v-model:income-type="state.incomeType"
        :type="state.type"
        :today="today"
        @update:type="onTypeChange"
      />
      <FacturaClienteSection
        v-model:cliente-id="state.clienteId"
        :type="state.type"
        :clientes="clientes"
        :status="clientesStatus"
        @retry="loadClientes"
      />
      <FacturaPagoSection
        v-model:payment-type="state.paymentType"
        v-model:payment-method="state.paymentMethod"
        v-model:payment-due-date="state.paymentDueDate"
        :type="state.type"
      />
    </UForm>
  </div>
</template>
