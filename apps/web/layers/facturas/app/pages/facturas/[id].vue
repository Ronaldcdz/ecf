<script setup lang="ts">
// The emitted invoice (S5, S15; approved design "Factura emitida"): the e-NCF, "Datos del comprobante", the
// lines and the totals the API computed, and the DGII's estado (estado S1, S2, S7–S10). Right after "Emitir" the invoice is already in `useFacturas`, so
// there is no second call; opening the link later loads it. Printing with QR comes with the provider (Phase 3).
import {
  emittedLineRows,
  emittedSummary,
  factsOf,
  typeLabel,
} from '../../facturas/invoice-emitted'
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

// The buyer's document with the same mask the clientes layer uses ("RNC 1-01-12345-6").
const mask = useDocumentMask(() => factura.value?.buyer?.documentType ?? 'rnc')
watch(factura, (invoice) => mask.reset(invoice?.buyer?.documentNumber ?? ''), {
  immediate: true,
})
const documentText = computed(() => {
  const buyer = factura.value?.buyer
  if (!buyer) return ''
  return `${buyer.documentType === 'rnc' ? 'RNC' : 'Cédula'} ${mask.display.value}`
})

const facts = computed(() =>
  factura.value ? factsOf(factura.value, documentText.value) : [],
)
const lines = computed(() =>
  factura.value ? emittedLineRows(factura.value) : [],
)
const summary = computed(() =>
  factura.value ? emittedSummary(factura.value) : { rows: [], total: '' },
)
</script>

<template>
  <div class="flex max-w-6xl flex-col gap-4 p-4 md:p-6">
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

      <div class="flex flex-wrap items-end gap-3">
        <div class="flex min-w-60 flex-1 flex-col gap-1">
          <span class="text-sm text-muted">{{ typeLabel(factura.type) }}</span>
          <div
            class="flex flex-col items-start gap-2 sm:flex-row sm:items-center"
          >
            <span
              class="text-3xl font-bold tracking-wide text-highlighted tabular-nums"
              >{{ factura.encf }}</span
            >
            <FacturaEstadoBadge :status="factura.status" />
          </div>
        </div>
        <UButton
          color="neutral"
          variant="outline"
          icon="i-lucide-printer"
          label="Imprimir"
          disabled
          aria-describedby="imprimir-ayuda"
        />
        <UButton
          icon="i-lucide-plus"
          label="Nueva factura"
          to="/facturas/nueva"
        />
      </div>
      <p id="imprimir-ayuda" class="-mt-2 text-xs text-muted">
        La representación impresa con código QR estará disponible al conectar el
        proveedor de e-CF.
      </p>

      <UCard as="section" aria-labelledby="sec-datos">
        <h2
          id="sec-datos"
          class="mb-4 text-base font-semibold text-highlighted"
        >
          Datos del comprobante
        </h2>
        <dl
          class="grid grid-cols-1 gap-x-6 sm:grid-cols-2 lg:grid-cols-3 gap-y-4"
        >
          <div
            v-for="fact in facts"
            :key="fact.label"
            class="flex flex-col gap-0.5"
          >
            <dt class="text-xs font-medium text-muted">{{ fact.label }}</dt>
            <dd class="text-sm font-medium text-highlighted tabular-nums">
              {{ fact.value }}
            </dd>
          </div>
        </dl>
      </UCard>

      <UCard as="section" aria-labelledby="sec-lineas-e">
        <div class="flex flex-col gap-3">
          <h2
            id="sec-lineas-e"
            class="text-base font-semibold text-highlighted"
          >
            Líneas
          </h2>
          <div class="overflow-x-auto">
            <table
              class="w-full min-w-xl border-collapse text-sm"
              aria-labelledby="sec-lineas-e"
            >
              <thead>
                <tr
                  class="border-b border-default text-xs font-semibold text-muted"
                >
                  <th scope="col" class="pr-2 pb-2 text-left">Servicio</th>
                  <th scope="col" class="px-2 pb-2 text-right">Cant.</th>
                  <th scope="col" class="px-2 pb-2 text-right">
                    Precio sin ITBIS
                  </th>
                  <th scope="col" class="px-2 pb-2 text-left">ITBIS</th>
                  <th scope="col" class="pb-2 pl-2 text-right">Monto</th>
                </tr>
              </thead>
              <tbody>
                <tr
                  v-for="line in lines"
                  :key="line.key"
                  class="border-b border-default"
                >
                  <td class="py-2.5 pr-2 text-highlighted">{{ line.name }}</td>
                  <td class="px-2 py-2.5 text-right tabular-nums">
                    {{ line.quantity }}
                  </td>
                  <td class="px-2 py-2.5 text-right tabular-nums">
                    {{ line.price }}
                  </td>
                  <td class="px-2 py-2.5">{{ line.rate }}</td>
                  <td
                    class="py-2.5 pl-2 text-right font-medium text-highlighted tabular-nums"
                  >
                    {{ line.amount }}
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
          <dl class="ml-auto flex w-full max-w-xs flex-col gap-2 text-sm">
            <div
              v-for="row in summary.rows"
              :key="row.label"
              class="flex justify-between gap-3"
            >
              <dt class="text-muted">{{ row.label }}</dt>
              <dd class="text-default tabular-nums">{{ row.value }}</dd>
            </div>
            <div
              class="flex items-baseline justify-between gap-3 border-t border-default pt-2"
            >
              <dt class="font-semibold text-highlighted">Total</dt>
              <dd class="text-xl font-bold text-highlighted tabular-nums">
                RD$ {{ summary.total }}
              </dd>
            </div>
          </dl>
        </div>
      </UCard>
    </template>
  </div>
</template>
