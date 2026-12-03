<script setup lang="ts">
// The create/edit modal (S1, S5, S6, S8, S10, S11; ADR 0090, 0104, 0109, 0110). It owns the
// form values, shows them, and saves through `useClientes`. The rules live elsewhere: the
// schema in `packages/shared` validates, `cliente-form.ts` links the lists and
// `document-mask.ts` formats the document.
import { clienteInputSchema } from '@ecf/shared'
import type { Cliente, ClienteData, DocumentType } from '@ecf/shared'
import type { FormSubmitEvent } from '@nuxt/ui'
import { ClientesError } from '../clientes/clientes-request'
import {
  documentPlaceholder,
  emptyForm,
  formErrorsFrom,
  formFromCliente,
  modalTitle,
  municipalityItems,
  provinceFormItems,
  withDocumentType,
  withProvince,
} from '../clientes/cliente-form'
import type { ClienteFormState } from '../clientes/cliente-form'
import { documentTypeLabel } from '../clientes/clientes-view'

// `cliente` is the client being edited; without it the modal creates a new one.
const props = defineProps<{ cliente?: Cliente }>()
const open = defineModel<boolean>('open', { required: true })

const { create, update } = useClientes()
const toast = useToast()

const state = reactive<ClienteFormState>(emptyForm())
const mask = useDocumentMask(() => state.documentType)
const form = useTemplateRef('form')
const numberField = useTemplateRef('numberField')
const saving = ref(false)
const failure = ref<string | null>(null)

const typeItems: { label: string; value: DocumentType }[] = [
  { label: documentTypeLabel('rnc'), value: 'rnc' },
  { label: documentTypeLabel('cedula'), value: 'cedula' },
]
const provinceItems = provinceFormItems()
const municipalities = computed(() => municipalityItems(state.province))

// The mask owns the digits; the form state keeps a copy for the schema to validate.
watch(mask.digits, (digits) => {
  state.documentNumber = digits
})

// Every time the modal opens it starts from the client being edited, or from an empty form.
watch(
  open,
  (isOpen) => {
    if (!isOpen) return
    Object.assign(
      state,
      props.cliente ? formFromCliente(props.cliente) : emptyForm(),
    )
    mask.reset(state.documentNumber)
    failure.value = null
  },
  { immediate: true },
)

function onTypeChange(type: DocumentType) {
  Object.assign(state, withDocumentType(state, type))
  mask.reset(state.documentNumber)
}

function onProvinceChange(code: string | null | undefined) {
  Object.assign(state, withProvince(state, code))
}

async function onNumberInput(raw: string | number) {
  mask.onInput(String(raw))
  // If the text did not change (for example the user typed a letter), Vue has nothing to update
  // and the browser would keep the letter; this puts the masked text back.
  await nextTick()
  const input = numberField.value?.inputRef
  if (input && input.value !== mask.display.value)
    input.value = mask.display.value
}

async function onSubmit(event: FormSubmitEvent<ClienteData>) {
  saving.value = true
  failure.value = null
  try {
    const saved = props.cliente
      ? await update(props.cliente.id, event.data)
      : await create(event.data)
    // `duration: 0` keeps the toast until the user closes it, and toasts stack (ADR 0109).
    toast.add({
      title: 'Cliente guardado',
      description: saved.businessName,
      color: 'success',
      icon: 'i-lucide-circle-check',
      duration: 0,
    })
    open.value = false
  } catch (error) {
    if (
      error instanceof ClientesError &&
      error.kind === 'validation' &&
      error.fieldErrors
    ) {
      // For example a repeated document (S10): the message goes under its field.
      form.value?.setErrors(formErrorsFrom(error.fieldErrors))
    } else {
      failure.value =
        error instanceof Error
          ? error.message
          : 'No pudimos guardar el cliente. Inténtalo de nuevo.'
    }
  } finally {
    saving.value = false
  }
}

// On phones the modal fills the screen except a strip on top, where the list shows through
// (ADR 0110). Only standard Tailwind utilities, no arbitrary values (CLAUDE.md).
const modalUi = {
  content:
    'sm:max-w-xl max-sm:inset-x-0 max-sm:top-12 max-sm:bottom-0 max-sm:w-auto max-sm:max-h-none max-sm:translate-x-0 max-sm:translate-y-0 max-sm:rounded-b-none',
  footer: 'justify-end gap-3',
}
</script>

<template>
  <UModal v-model:open="open" :title="modalTitle(cliente)" :ui="modalUi">
    <template #body>
      <UForm
        id="cliente-form"
        ref="form"
        :schema="clienteInputSchema"
        :state="state"
        class="flex flex-col gap-4"
        @submit="onSubmit"
      >
        <p class="text-sm text-muted">
          Los campos con <span class="text-error">*</span> son obligatorios.
        </p>

        <UAlert
          v-if="failure"
          role="alert"
          color="error"
          variant="subtle"
          icon="i-lucide-circle-alert"
          :title="failure"
        />

        <div class="grid gap-4 sm:grid-cols-2">
          <UFormField name="documentType" label="Tipo de documento" required>
            <USelect
              :model-value="state.documentType"
              :items="typeItems"
              class="w-full"
              @update:model-value="onTypeChange"
            />
          </UFormField>
          <UFormField
            name="documentNumber"
            :label="documentTypeLabel(state.documentType)"
            help="Escribe solo los números; los guiones se agregan solos."
            required
          >
            <UInput
              ref="numberField"
              :model-value="mask.display.value"
              inputmode="numeric"
              :placeholder="documentPlaceholder(state.documentType)"
              class="w-full"
              @update:model-value="onNumberInput"
            />
          </UFormField>
        </div>

        <UFormField name="businessName" label="Razón social" required>
          <UInput v-model="state.businessName" class="w-full" />
        </UFormField>

        <UFormField name="email" label="Correo">
          <UInput
            v-model="state.email"
            type="email"
            placeholder="facturas@cliente.com"
            class="w-full"
          />
        </UFormField>

        <UFormField name="address" label="Dirección">
          <UInput v-model="state.address" class="w-full" />
        </UFormField>

        <div class="grid gap-4 sm:grid-cols-2">
          <UFormField name="province" label="Provincia">
            <div class="flex items-center gap-1">
              <USelectMenu
                :model-value="state.province"
                :items="provinceItems"
                value-key="value"
                placeholder="Selecciona una provincia"
                :search-input="{ placeholder: 'Buscar provincia' }"
                class="min-w-0 flex-1"
                @update:model-value="onProvinceChange"
              />
              <!-- A real button next to the select: the built-in "x" lives inside the select's
                   own button, so the keyboard cannot reach it. -->
              <UButton
                v-if="state.province"
                icon="i-lucide-x"
                color="neutral"
                variant="ghost"
                aria-label="Quitar provincia"
                @click="onProvinceChange(undefined)"
              />
            </div>
          </UFormField>
          <UFormField name="municipality" label="Municipio">
            <div class="flex items-center gap-1">
              <USelectMenu
                v-model="state.municipality"
                :items="municipalities"
                value-key="value"
                :disabled="!state.province"
                :placeholder="
                  state.province
                    ? 'Selecciona un municipio'
                    : 'Elige primero la provincia'
                "
                :search-input="{ placeholder: 'Buscar municipio' }"
                class="min-w-0 flex-1"
              />
              <UButton
                v-if="state.municipality"
                icon="i-lucide-x"
                color="neutral"
                variant="ghost"
                aria-label="Quitar municipio"
                @click="state.municipality = undefined"
              />
            </div>
          </UFormField>
        </div>
      </UForm>
    </template>

    <template #footer="{ close }">
      <UButton
        label="Cancelar"
        color="neutral"
        variant="outline"
        @click="close"
      />
      <UButton
        type="submit"
        form="cliente-form"
        label="Guardar"
        :loading="saving"
      />
    </template>
  </UModal>
</template>
