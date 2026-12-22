<script setup lang="ts">
// "Nueva factura" (S1–S4, S8; ADR 0154). Container component: it owns the header and the lines, loads the
// clients and the catalog through `useClientes` and `useServicios` (ADR 0153), validates with
// `invoiceInputSchema` and computes the totals with the shared functions (ADR 0138). The sections are
// presentational.
import {
  INVOICE_LINES_MAX,
  invoiceInputSchema,
  invoiceTotals,
  todayInSantoDomingo,
} from '@ecf/shared'
import type { ECfTypeCode, InvoiceData } from '@ecf/shared'
import type { FormErrorEvent, FormSubmitEvent } from '@nuxt/ui'
import { FacturasError } from '../../facturas/facturas-request'
import { formErrorsFrom } from '../../facturas/invoice-emitted'
import {
  browserStorage,
  draftSummary,
  hasChanges,
  readDraft,
  removeDraft,
  writeDraft,
} from '../../facturas/invoice-draft'
import type { InvoiceDraft } from '../../facturas/invoice-draft'
import { emptyInvoiceForm, withType } from '../../facturas/invoice-form'
import type { InvoiceFormState } from '../../facturas/invoice-form'
import { invoiceDocument } from '../../facturas/invoice-document'
import { incompleteLinesText } from '../../facturas/invoice-preview'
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
const { emit: emitInvoice } = useFacturas()
const {
  servicios,
  status: serviciosStatus,
  load: loadServicios,
} = useServicios()
// The draft (S12, S13): one per user, by the email of the session (ADRs 0147, 0157).
const session = useSessionStore()
const email = computed(() => session.user?.email ?? null)
// A saved draft waiting for "Continuar borrador" or "Empezar una nueva" (ADR 0148).
const savedDraft = ref<InvoiceDraft | null>(null)
const draftRows = computed(() =>
  savedDraft.value ? draftSummary(savedDraft.value, clientes.value) : null,
)
// Set right before a leave the user already decided (or after emitting): no more saving, no question.
let leaveAllowed = false
const changed = computed(() =>
  hasChanges(header, lines.value, discountsOn.value, today),
)

// Each list loads once for the whole app (ADR 0088): coming back keeps it.
onMounted(() => {
  if (clientesStatus.value === 'idle') void loadClientes()
  if (serviciosStatus.value === 'idle') void loadServicios()
  if (email.value) savedDraft.value = readDraft(browserStorage(), email.value)
})

// Autosave while the user types (ADR 0146). Not while the draft question is open, so the saved draft is not
// replaced by the empty form before the user chooses. Back to an untouched form, there is nothing to keep.
watch(
  [() => ({ ...header }), lines, discountsOn],
  () => {
    if (!email.value || savedDraft.value || leaveAllowed) return
    if (!changed.value) {
      removeDraft(browserStorage(), email.value)
      return
    }
    writeDraft(browserStorage(), email.value, {
      savedAt: new Date().toISOString(),
      header: { ...header },
      lines: lines.value,
      discountsOn: discountsOn.value,
    })
  },
  { deep: true },
)

function continueDraft() {
  const draft = savedDraft.value
  if (!draft) return
  Object.assign(header, draft.header)
  lines.value = draft.lines
  discountsOn.value = draft.discountsOn
  savedDraft.value = null
}

function startNew() {
  if (email.value) removeDraft(browserStorage(), email.value)
  savedDraft.value = null
}

// Leaving with changes asks first (ADR 0146). Closing the tab asks nothing: the draft is already saved.
// Signing out leaves with no question: logging out deletes the draft (ADR 0147).
const pendingLeave = ref<string | null>(null)
onBeforeRouteLeave((to) => {
  if (leaveAllowed || !session.isSignedIn || !changed.value) return true
  pendingLeave.value = to.fullPath
  return false
})

async function leave(discard: boolean) {
  const to = pendingLeave.value
  pendingLeave.value = null
  if (discard && email.value) removeDraft(browserStorage(), email.value)
  leaveAllowed = true
  // A leave cancelled on the way (another guard) keeps the user here: autosave and the question come back.
  if (to && (await navigateTo(to))) leaveAllowed = false
}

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

// "Emitir factura" (S3, S5): the button lives in the side panel, outside the <form>, so it asks the form to
// submit. UForm validates everything first; only a valid invoice is sent.
const form = useTemplateRef('form')
const emitting = ref(false)
const emitError = ref<string | null>(null)
const missingClient = ref(false)
// Choosing a client swaps the search for a card, so no input of the field tells the form it changed: ask it
// to check that field again, which clears "Elige el cliente." shown when the search lost the focus.
watch(
  () => header.clienteId,
  () => {
    missingClient.value = false
    void form.value?.validate({ name: 'clienteId', silent: true })
  },
  // After the render: UForm reads the new client from its `state` prop only once Vue has updated it.
  { flush: 'post' },
)

async function onSubmit(event: FormSubmitEvent<InvoiceData>) {
  emitting.value = true
  emitError.value = null
  try {
    const invoice = await emitInvoice(event.data)
    // Emitting deletes the draft (ADR 0146) and leaves with no question.
    if (email.value) removeDraft(browserStorage(), email.value)
    leaveAllowed = true
    // No reset here if this navigation fails: the invoice is already emitted, so its data must never come
    // back as a draft that could be emitted twice.
    await navigateTo(`/facturas/${invoice.id}`)
  } catch (error) {
    // A 400 puts each message under its field, as if the form had found it (`lines.0.quantity`, `clienteId`).
    const known = error instanceof FacturasError
    emitError.value = known
      ? error.message
      : 'No pudimos emitir la factura. Inténtalo de nuevo.'
    if (known && error.fieldErrors) {
      const errors = formErrorsFrom(error.fieldErrors)
      form.value?.setErrors(errors)
      missingClient.value = errors.some((e) => e.name === 'clienteId')
    }
  } finally {
    emitting.value = false
  }
}

// The form found errors: say so in the panel when the client is missing, and take the focus to the first one.
function onError(event: FormErrorEvent) {
  missingClient.value = event.errors.some((e) => e.name === 'clienteId')
  const first = event.errors[0]?.id
  if (first) document.getElementById(first)?.focus()
}

// "Vista previa" (S4): the document of the form as it is now, in a fullscreen modal. It is built only while
// the modal is open, with the active company as issuer and the client chosen in the form (null when none).
// Closing changes nothing in the form.
const previewOpen = ref(false)
const company = computed(() => session.activeCompany)
const previewDocument = computed(() =>
  previewOpen.value && company.value
    ? invoiceDocument(
        {
          kind: 'draft',
          header,
          lines: lines.value,
          discountsOn: discountsOn.value,
          cliente:
            clientes.value.find((c) => c.id === header.clienteId) ?? null,
        },
        company.value,
      )
    : null,
)
const previewNotice = computed(() =>
  incompleteLinesText(lines.value, discountsOn.value),
)

// Turning "Aplicar descuentos" off erases every discount (ADR 0155).
function setDiscounts(on: boolean) {
  discountsOn.value = on
  if (!on) lines.value = linesWithoutDiscounts(lines.value)
}
</script>

<template>
  <div class="flex flex-col gap-6 p-4 md:p-6 lg:flex-row lg:items-start">
    <UForm
      ref="form"
      :schema="invoiceInputSchema"
      :state="payload"
      :validate-on="['change', 'blur']"
      aria-label="Nueva factura"
      class="flex min-w-0 flex-1 flex-col gap-4"
      @submit="onSubmit"
      @error="onError"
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

    <FacturaResumen :totals="totals" class="w-full lg:w-80 lg:shrink-0">
      <p v-if="missingClient" class="text-sm font-medium text-error">
        Falta el cliente para emitir.
      </p>
      <UAlert
        v-else-if="emitError"
        color="error"
        variant="subtle"
        icon="i-lucide-circle-alert"
        :title="emitError"
      />
      <UButton
        size="lg"
        block
        color="neutral"
        variant="outline"
        icon="i-lucide-eye"
        label="Vista previa"
        :disabled="!company"
        @click="previewOpen = true"
      />
      <UButton
        size="lg"
        block
        label="Emitir factura"
        :loading="emitting"
        @click="form?.submit()"
      />
    </FacturaResumen>

    <FacturaVistaPreviaModal
      v-model:open="previewOpen"
      :document="previewDocument"
      :notice="previewNotice"
    />
    <FacturaBorradorModal
      :open="draftRows !== null"
      :saved-at="draftRows?.savedAt ?? ''"
      :type-and-client="draftRows?.typeAndClient ?? ''"
      :lines-and-total="draftRows?.linesAndTotal ?? ''"
      @continue="continueDraft"
      @start-new="startNew"
    />
    <FacturaSalirModal
      :open="pendingLeave !== null"
      @keep="leave(false)"
      @discard="leave(true)"
      @stay="pendingLeave = null"
    />
  </div>
</template>
