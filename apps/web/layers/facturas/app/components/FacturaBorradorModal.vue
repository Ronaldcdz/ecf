<script setup lang="ts">
// "Tienes una factura sin emitir" (S13; ADRs 0148, 0150): asked before the form is used, so an old sale is
// not emitted by mistake. There is no way to close it without choosing. Presentational.
defineProps<{
  open: boolean
  savedAt: string
  typeAndClient: string
  linesAndTotal: string
}>()
const emit = defineEmits<{ continue: []; startNew: [] }>()
</script>

<template>
  <UModal
    :open="open"
    :dismissible="false"
    :close="false"
    title="Tienes una factura sin emitir"
    description="¿Quieres continuar el borrador o empezar una factura nueva? Si empiezas una nueva, el borrador se borra."
  >
    <template #body>
      <dl class="flex flex-col gap-1.5 rounded-lg bg-elevated p-3 text-sm">
        <div class="flex justify-between gap-3">
          <dt class="text-muted">Guardado</dt>
          <dd>{{ savedAt }}</dd>
        </div>
        <div class="flex justify-between gap-3">
          <dt class="text-muted">Tipo y cliente</dt>
          <dd class="text-right">{{ typeAndClient }}</dd>
        </div>
        <div class="flex justify-between gap-3">
          <dt class="text-muted">Líneas y total</dt>
          <dd class="tabular-nums">{{ linesAndTotal }}</dd>
        </div>
      </dl>
    </template>
    <template #footer>
      <div class="flex w-full flex-wrap justify-end gap-2">
        <UButton
          color="neutral"
          variant="outline"
          label="Empezar una nueva"
          @click="emit('startNew')"
        />
        <UButton label="Continuar borrador" @click="emit('continue')" />
      </div>
    </template>
  </UModal>
</template>
