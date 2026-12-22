<script setup lang="ts">
import type { InvoiceDocument } from '../facturas/invoice-document'
import { SHEET_WIDTH_PX } from '../facturas/invoice-preview'

// The invoice document at its real size, or scaled down to the space available on a narrow screen (boards
// 04, 05 and 06; the browser's pinch zoom enlarges it). Shared by the "Vista previa" modal and the emitted
// invoice page (ADR 0198).
defineProps<{ document: InvoiceDocument }>()

const { viewer, content, scale, scaledHeight } = useFitToWidth()
</script>

<template>
  <div ref="viewer" class="w-full">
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
