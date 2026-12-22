<script setup lang="ts">
// The emitted invoice (board design/vista-previa-factura/05-factura-emitida.html): the e-NCF, the DGII's estado
// (estado S1, S2, S7–S10), the payment terms (ADR 0214) and the invoice document, which "Imprimir" prints
// (vista previa S3, S7). Right after "Emitir" the invoice is already in `useFacturas`, so there is no second
// call; opening the link later loads it. The sheet says it is not valid until it has a QR (S8, Phase 3).
// The page is as wide as the sheet (816 px) plus its padding, so everything lines up with it.
import { invoiceDocument } from '../../facturas/invoice-document'
import { termsOf } from '../../facturas/invoice-emitted'
import { invoiceStatusAlert } from '../../facturas/invoice-status-view'

definePageMeta({
  title: 'Factura',
  parent: { label: 'Facturas', to: '/facturas' },
})

const route = useRoute()
const id = computed(() => String(route.params.id))
const { factura, status, errorMessage, load } = useFacturas()

// While the e-CF is "en proceso" this keeps `factura` up to date.
const { phase, retry } = useInvoiceStatusPolling()
const statusAlert = computed(() =>
  factura.value ? invoiceStatusAlert(factura.value, phase.value) : null,
)

onMounted(() => void load(id.value))
watch(id, (next) => void load(next))

// The header shows the e-NCF once the invoice is here: "Facturas › E310000000001".
usePageTitle(() =>
  status.value === 'success' ? (factura.value?.encf ?? null) : null,
)
useHead({ title: () => factura.value?.encf ?? 'Factura' })

const session = useSessionStore()
const invoiceSheets = computed(() =>
  factura.value && session.activeCompany
    ? invoiceDocument(
        { kind: 'emitted', invoice: factura.value },
        session.activeCompany,
      )
    : null,
)
const terms = computed(() => (factura.value ? termsOf(factura.value) : []))

// Printing is the browser's: invoice-print.css makes it print only the sheets (S7, ADR 0201).
function print() {
  window.print()
}
</script>

<template>
  <div class="mx-auto flex w-full max-w-216 flex-col gap-4 p-4 md:p-6">
    <div
      v-if="status === 'loading' || status === 'idle'"
      class="flex flex-col gap-4"
      aria-busy="true"
    >
      <span class="sr-only">Cargando la factura…</span>
      <USkeleton class="h-12 w-full" />
      <USkeleton class="h-10 w-72" />
      <USkeleton class="h-40 w-full" />
      <USkeleton class="h-56 w-full" />
    </div>

    <UEmpty
      v-else-if="status === 'not-found'"
      icon="i-lucide-file-x"
      :title="errorMessage ?? 'No existe esa factura.'"
      :actions="[
        {
          label: 'Ver facturas',
          to: '/facturas',
          color: 'neutral',
          variant: 'outline',
        },
      ]"
    />

    <UAlert
      v-else-if="status === 'error'"
      color="error"
      variant="subtle"
      icon="i-lucide-circle-alert"
      :title="
        errorMessage ?? 'No pudimos cargar la factura. Inténtalo de nuevo.'
      "
      :actions="[
        {
          label: 'Reintentar',
          color: 'error',
          variant: 'outline',
          onClick: () => load(id),
        },
      ]"
    />

    <template v-else-if="factura">
      <div class="flex flex-wrap items-center justify-between gap-3">
        <div class="flex flex-wrap items-center gap-2.5">
          <span class="text-xl font-bold text-highlighted tabular-nums">{{
            factura.encf
          }}</span>
          <FacturaEstadoBadge :status="factura.status" />
        </div>
        <div class="flex gap-2">
          <UButton
            color="neutral"
            variant="outline"
            icon="i-lucide-printer"
            label="Imprimir"
            :disabled="invoiceSheets === null"
            @click="print"
          />
          <UButton
            icon="i-lucide-plus"
            label="Nueva factura"
            to="/facturas/nueva"
          />
        </div>
      </div>

      <div role="status">
        <UAlert
          v-if="statusAlert"
          orientation="horizontal"
          :color="statusAlert.color"
          variant="subtle"
          :icon="statusAlert.icon"
          :title="statusAlert.title"
          :ui="{
            root: 'flex-wrap items-start',
            wrapper: 'min-w-60',
            icon: statusAlert.spinning
              ? 'animate-spin motion-reduce:animate-none'
              : '',
            actions: 'w-full sm:w-auto',
          }"
        >
          <template #description>
            {{ statusAlert.description }}
            <ul
              v-if="statusAlert.messages.length"
              class="mt-2 flex list-disc flex-col gap-1 pl-5"
            >
              <li v-for="message in statusAlert.messages" :key="message">
                {{ message }}
              </li>
            </ul>
          </template>
          <template v-if="statusAlert.canRetry" #actions>
            <UButton
              color="info"
              variant="outline"
              label="Consultar de nuevo"
              class="w-full justify-center sm:w-auto"
              :icon="
                statusAlert.retrying ? 'i-lucide-loader-circle' : undefined
              "
              :ui="{
                leadingIcon: statusAlert.retrying
                  ? 'animate-spin motion-reduce:animate-none'
                  : '',
              }"
              :aria-disabled="statusAlert.retrying"
              @click="retry"
            />
          </template>
        </UAlert>
      </div>

      <dl class="flex flex-wrap gap-x-6 gap-y-1 text-sm">
        <div v-for="term in terms" :key="term.label" class="flex gap-1.5">
          <dt class="shrink-0 text-muted">{{ term.label }}:</dt>
          <dd class="text-highlighted tabular-nums">{{ term.value }}</dd>
        </div>
      </dl>

      <FacturaVisor v-if="invoiceSheets" :document="invoiceSheets" />
    </template>
  </div>
</template>
