<script setup lang="ts">
// "¿Salir sin emitir la factura?" (S12; ADR 0146): leaving with changes decides what happens to the draft,
// which is already saved. Closing it (Escape or outside) means "Seguir editando". Presentational.
defineProps<{ open: boolean }>()
const emit = defineEmits<{ keep: []; discard: []; stay: [] }>()
</script>

<template>
  <UModal
    :open="open"
    :close="false"
    title="¿Salir sin emitir la factura?"
    description="Tu borrador está guardado en este navegador. Puedes conservarlo para seguir después o descartarlo."
    @update:open="(value) => !value && emit('stay')"
  >
    <template #footer>
      <div class="flex w-full flex-wrap justify-end gap-2">
        <UButton
          color="error"
          variant="ghost"
          label="Descartar borrador"
          @click="emit('discard')"
        />
        <UButton
          color="neutral"
          variant="outline"
          label="Seguir editando"
          @click="emit('stay')"
        />
        <UButton label="Salir y conservar borrador" @click="emit('keep')" />
      </div>
    </template>
  </UModal>
</template>
