<script setup lang="ts">
// The create/edit modal (S1, S2, S4-S9; ADR 0125, 0132, 0133). It owns the form values, shows
// them, and saves through `useServicios`. The rules live elsewhere: the schema in
// `packages/shared` validates and `servicio-form.ts` builds the lists and reads the price.
import {
  SERVICIO_DESCRIPTION_MAX,
  SERVICIO_NAME_MAX,
  servicioInputSchema,
} from '@ecf/shared'
import type { Servicio, ServicioData } from '@ecf/shared'
import type { FormSubmitEvent } from '@nuxt/ui'
import { ServiciosError } from '../servicios/servicios-request'
import {
  emptyForm,
  formErrorsFrom,
  formFromServicio,
  itemTypeItems,
  modalTitle,
  priceFromText,
  priceInputText,
  rateItems,
  unitItems,
} from '../servicios/servicio-form'
import type { ServicioFormState } from '../servicios/servicio-form'

// `servicio` is the service being edited; without it the modal creates a new one.
const props = defineProps<{ servicio?: Servicio }>()
const open = defineModel<boolean>('open', { required: true })

const { create, update } = useServicios()
const toast = useToast()

const state = reactive<ServicioFormState>(emptyForm())
// The price field owns its text ("2,500.00"); the state keeps the number for the schema.
const priceText = ref('')
const form = useTemplateRef('form')
const saving = ref(false)
const failure = ref<string | null>(null)

const typeItems = itemTypeItems()
const rates = rateItems()
const units = unitItems()

// Every time the modal opens it starts from the service being edited, or from an empty form.
watch(
  open,
  (isOpen) => {
    if (!isOpen) return
    Object.assign(
      state,
      props.servicio ? formFromServicio(props.servicio) : emptyForm(),
    )
    priceText.value =
      state.unitPrice === undefined ? '' : priceInputText(state.unitPrice)
    failure.value = null
  },
  { immediate: true },
)

function onPriceInput(text: string | number) {
  priceText.value = String(text)
  state.unitPrice = priceFromText(priceText.value)
}

async function onSubmit(event: FormSubmitEvent<ServicioData>) {
  saving.value = true
  failure.value = null
  try {
    const saved = props.servicio
      ? await update(props.servicio.id, event.data)
      : await create(event.data)
    // `duration: 0` keeps the toast until the user closes it, and toasts stack (ADR 0109).
    toast.add({
      title: 'Servicio guardado',
      description: saved.name,
      color: 'success',
      icon: 'i-lucide-circle-check',
      duration: 0,
    })
    open.value = false
  } catch (error) {
    const fieldErrors =
      error instanceof ServiciosError && error.kind === 'validation'
        ? formErrorsFrom(error.fieldErrors ?? {})
        : []
    if (fieldErrors.length > 0) {
      form.value?.setErrors(fieldErrors)
    } else {
      failure.value =
        error instanceof Error
          ? error.message
          : 'No pudimos guardar el servicio. Inténtalo de nuevo.'
    }
  } finally {
    saving.value = false
  }
}

// On phones the modal fills the screen except a strip on top, where the list shows through
// (ADR 0110, same as clientes). Only standard Tailwind utilities, no arbitrary values (CLAUDE.md).
const modalUi = {
  content:
    'sm:max-w-xl max-sm:inset-x-0 max-sm:top-12 max-sm:bottom-0 max-sm:w-auto max-sm:max-h-none max-sm:translate-x-0 max-sm:translate-y-0 max-sm:rounded-b-none',
  footer: 'justify-end gap-3',
}
// The help text and its counter share one line, as in the design.
const helpUi = { help: 'w-full' }
</script>

<template>
  <!-- While a save runs the modal cannot be closed: its answer must land in this form, not in
       one opened afterwards (review R3-001). -->
  <UModal
    v-model:open="open"
    :title="modalTitle(servicio)"
    :ui="modalUi"
    :dismissible="!saving"
    :close="{ disabled: saving }"
  >
    <template #body>
      <UForm
        id="servicio-form"
        ref="form"
        :schema="servicioInputSchema"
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

        <UFormField
          name="name"
          label="Nombre"
          help="Como aparecerá en la factura."
          required
          :ui="helpUi"
        >
          <UInput
            v-model="state.name"
            :maxlength="SERVICIO_NAME_MAX"
            class="w-full"
          />
          <template #help="{ help }">
            <span class="flex justify-between gap-2">
              <span>{{ help }}</span>
              <span class="tabular-nums" aria-hidden="true">
                {{ state.name.length }}/{{ SERVICIO_NAME_MAX }}
              </span>
            </span>
          </template>
        </UFormField>

        <div class="grid gap-4 sm:grid-cols-2">
          <UFormField name="itemType" label="Bien o servicio" required>
            <URadioGroup
              v-model="state.itemType"
              :items="typeItems"
              orientation="horizontal"
              variant="table"
              aria-label="Bien o servicio"
              :ui="{ item: 'flex-1' }"
            />
          </UFormField>
          <UFormField name="itbisRate" label="Tasa de ITBIS" required>
            <USelect
              v-model="state.itbisRate"
              :items="rates"
              placeholder="Selecciona una tasa"
              class="w-full"
            />
          </UFormField>
        </div>

        <div class="grid gap-4 sm:grid-cols-2">
          <UFormField
            name="unitPrice"
            label="Precio sin ITBIS"
            help="El ITBIS se suma al facturar."
            required
          >
            <UInput
              :model-value="priceText"
              inputmode="decimal"
              placeholder="0.00"
              class="w-full"
              :ui="{ base: 'text-right tabular-nums' }"
              @update:model-value="onPriceInput"
            >
              <template #leading>
                <span class="text-sm text-muted">RD$</span>
              </template>
            </UInput>
          </UFormField>
          <UFormField
            name="unitOfMeasure"
            label="Unidad de medida"
            help="Opcional."
          >
            <div class="flex items-center gap-1">
              <USelectMenu
                v-model="state.unitOfMeasure"
                :items="units"
                value-key="value"
                :filter-fields="['label', 'abbreviation']"
                placeholder="Selecciona una unidad"
                :search-input="{ placeholder: 'Buscar unidad' }"
                class="min-w-0 flex-1"
              >
                <template #item-trailing="{ item }">
                  <span class="text-xs text-muted">{{
                    item.abbreviation
                  }}</span>
                </template>
              </USelectMenu>
              <!-- A real button next to the select, as in clientes: the keyboard reaches it. -->
              <UButton
                v-if="state.unitOfMeasure !== undefined"
                icon="i-lucide-x"
                color="neutral"
                variant="ghost"
                aria-label="Quitar unidad de medida"
                @click="state.unitOfMeasure = undefined"
              />
            </div>
          </UFormField>
        </div>

        <UFormField
          name="description"
          label="Descripción adicional"
          help="Opcional. Detalle extra que acompaña al nombre."
          :ui="helpUi"
        >
          <UTextarea
            v-model="state.description"
            :rows="3"
            :maxlength="SERVICIO_DESCRIPTION_MAX"
            class="w-full"
          />
          <template #help="{ help }">
            <span class="flex justify-between gap-2">
              <span>{{ help }}</span>
              <span class="tabular-nums" aria-hidden="true">
                {{ state.description.length }}/{{ SERVICIO_DESCRIPTION_MAX }}
              </span>
            </span>
          </template>
        </UFormField>
      </UForm>
    </template>

    <template #footer="{ close }">
      <UButton
        label="Cancelar"
        color="neutral"
        variant="outline"
        :disabled="saving"
        @click="close"
      />
      <UButton
        type="submit"
        form="servicio-form"
        label="Guardar"
        :loading="saving"
      />
    </template>
  </UModal>
</template>
