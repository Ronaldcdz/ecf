<script setup lang="ts">
import type { InvoiceDocument } from '../facturas/invoice-document'
import { SHEET_WIDTH_PX } from '../facturas/invoice-preview'

// "Vista previa" (T7, S3, S4, S7; ADR 0199): the invoice document in a fullscreen modal, as approved in
// design/vista-previa-factura/04-modal-vista-previa.html (desktop) and 06-modal-movil.html (phone).
// Desktop: title, hint and the actions "Imprimir", "Volver a editar" and "Cerrar" in the top bar.
// Phone: the title and "Cerrar" on top, the actions in a dock at the bottom, and the sheet scaled to the
// screen width (the browser's pinch zoom enlarges it). The page owns the data and builds the document;
// this component only shows it. Closing (button, Escape) only closes: nothing in the form changes.
const open = defineModel<boolean>('open', { required: true })
defineProps<{
  document: InvoiceDocument | null
  /** Lines left out of the sheet (ADR 0212). Shown in the modal only, so it is never printed. */
  notice: string | null
}>()

const { viewer, content, scale, scaledHeight } = useFitToWidth()

// Printing is the browser's: invoice-print.css makes it print only the sheets (S7, ADR 0201).
function print() {
  window.print()
}
</script>

<template>
  <UModal
    v-model:open="open"
    fullscreen
    title="Vista previa"
    description="Así quedará la factura. El e-NCF se asigna al emitir."
    :ui="{
      wrapper: 'flex-1',
      description: 'sr-only sm:not-sr-only',
      close: 'static',
      body: 'bg-elevated py-3 sm:py-8',
      footer: 'sm:hidden',
    }"
  >
    <template #actions>
      <div class="hidden gap-2 sm:flex">
        <UButton
          color="neutral"
          variant="outline"
          icon="i-lucide-printer"
          label="Imprimir"
          @click="print"
        />
        <UButton label="Volver a editar" @click="open = false" />
      </div>
    </template>

    <template #body>
      <UAlert
        v-if="notice"
        class="mx-auto mb-3 max-w-204 sm:mb-6"
        color="warning"
        variant="subtle"
        icon="i-lucide-triangle-alert"
        :title="notice"
      />
      <div v-if="document" ref="viewer" class="w-full">
        <div
          class="mx-auto"
          :style="{ width: `${SHEET_WIDTH_PX * scale}px`, height: scaledHeight }"
        >
          <div
            ref="content"
            class="w-204 origin-top-left"
            :style="scale === 1 ? undefined : { transform: `scale(${scale})` }"
          >
            <FacturaDocumento :document="document" />
          </div>
        </div>
        <p v-if="scale < 1" class="mt-3 text-center text-sm text-muted sm:hidden">
          Pellizca para ampliar.
        </p>
      </div>
    </template>

    <!-- The phone dock (board 06): two equal, tall buttons. -->
    <template #footer>
      <UButton
        class="min-h-11 flex-1 justify-center"
        color="neutral"
        variant="outline"
        icon="i-lucide-printer"
        label="Imprimir"
        @click="print"
      />
      <UButton
        class="min-h-11 flex-1 justify-center"
        label="Volver a editar"
        @click="open = false"
      />
    </template>
  </UModal>
</template>
