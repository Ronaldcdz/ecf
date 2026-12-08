<script setup lang="ts">
// The buyer (S1, S4; ADR 0049): required on 31, optional on 32 until RD$250,000.00. The list comes from
// `useClientes` (ADR 0153), loaded by the page; this component shows its loading, error and empty states.
import type { Cliente, ECfTypeCode } from '@ecf/shared'
import { clienteInitials, clienteSection } from '../facturas/invoice-form'

const props = defineProps<{
  type: ECfTypeCode
  clientes: Cliente[]
  status: 'idle' | 'loading' | 'success' | 'error'
}>()
const emit = defineEmits<{ retry: [] }>()
const clienteId = defineModel<string | null>('clienteId', { required: true })

// UInputMenu uses undefined for "nothing chosen"; the form uses null, as the schema expects.
const chosenId = computed<string | undefined>({
  get: () => clienteId.value ?? undefined,
  set: (value) => {
    clienteId.value = value ?? null
  },
})
const section = computed(() => clienteSection(props.type))
const selected = computed(
  () => props.clientes.find((c) => c.id === clienteId.value) ?? null,
)
const isLoading = computed(
  () => props.status === 'idle' || props.status === 'loading',
)

// The document is shown with its mask ("1-01-12345-6"), the same one the clientes layer uses.
const mask = useDocumentMask(() => selected.value?.documentType ?? 'rnc')
watch(selected, (cliente) => mask.reset(cliente?.documentNumber ?? ''), {
  immediate: true,
})
const documentLabel = computed(() =>
  selected.value
    ? `${selected.value.documentType === 'rnc' ? 'RNC' : 'Cédula'} ${mask.display.value}`
    : '',
)
</script>

<template>
  <UCard as="section" aria-labelledby="sec-cliente">
    <UFormField
      name="clienteId"
      :required="section.required"
      :help="selected ? undefined : (section.help ?? undefined)"
    >
      <template #label>
        <span class="inline-flex items-baseline gap-1.5">
          <h2 id="sec-cliente" class="text-base font-semibold text-highlighted">
            Cliente
          </h2>
          <span v-if="!section.required" class="text-sm font-normal text-muted"
            >(opcional)</span
          >
        </span>
      </template>

      <div
        v-if="selected"
        class="flex items-center gap-3 rounded-lg border border-default p-3"
      >
        <UAvatar
          :text="clienteInitials(selected.businessName)"
          aria-hidden="true"
        />
        <div class="flex min-w-0 flex-1 flex-col">
          <span class="truncate font-medium text-highlighted">{{
            selected.businessName
          }}</span>
          <span class="text-sm text-muted">{{ documentLabel }}</span>
        </div>
        <UButton
          color="neutral"
          variant="ghost"
          icon="i-lucide-x"
          aria-label="Cambiar cliente"
          @click="clienteId = null"
        />
      </div>

      <UAlert
        v-else-if="status === 'error'"
        role="alert"
        color="error"
        variant="subtle"
        icon="i-lucide-circle-alert"
        title="No se pudieron cargar los clientes"
        description="Revisa tu conexión e inténtalo de nuevo."
        :actions="[
          {
            label: 'Reintentar',
            icon: 'i-lucide-refresh-cw',
            color: 'neutral',
            variant: 'outline',
            onClick: () => emit('retry'),
          },
        ]"
      />

      <p
        v-else-if="status === 'success' && clientes.length === 0"
        class="text-sm text-muted"
      >
        Aún no tienes clientes.
        <ULink to="/clientes" class="font-medium text-primary"
          >Agrega uno en Clientes</ULink
        >.
      </p>

      <UInputMenu
        v-else
        v-model="chosenId"
        :items="clientes"
        value-key="id"
        label-key="businessName"
        :filter-fields="['businessName', 'documentNumber']"
        :loading="isLoading"
        :disabled="isLoading"
        icon="i-lucide-search"
        placeholder="Buscar por nombre, RNC o cédula"
        aria-labelledby="sec-cliente"
        class="w-full"
      >
        <template #empty>Ningún cliente coincide con la búsqueda.</template>
      </UInputMenu>
    </UFormField>
  </UCard>
</template>
