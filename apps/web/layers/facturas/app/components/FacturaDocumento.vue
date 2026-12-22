<script setup lang="ts">
import type { InvoiceDocument } from '../facturas/invoice-document'
import { paginateDocument } from '../facturas/invoice-sheets'

// The invoice document (T6, S1–S3, S10): one component for the draft in Nueva factura and for the
// emitted invoice (ADR 0198). It splits the document into Carta sheets (ADR 0209) and shows them stacked.
// Printing (S7, ADR 0201): a second copy of the sheets is teleported to <body> as `.invoice-print`,
// hidden on screen; invoice-print.css prints only that copy, one sheet per page, so neither the app
// layout nor a modal around the document reaches the paper. `ClientOnly`: Nuxt does not render a
// teleport to <body> on the server, and printing only happens in the browser.
const props = defineProps<{ document: InvoiceDocument }>()

const sheets = computed(() => paginateDocument(props.document))
</script>

<template>
  <div class="flex flex-col items-center gap-6">
    <FacturaHoja
      v-for="sheet in sheets"
      :key="sheet.pageText"
      :sheet="sheet"
      class="shadow-md ring ring-default"
    />

    <ClientOnly>
      <Teleport to="body">
        <div
          class="invoice-print hidden print:block"
          aria-hidden="true"
        >
          <FacturaHoja
            v-for="sheet in sheets"
            :key="sheet.pageText"
            :sheet="sheet"
          />
        </div>
      </Teleport>
    </ClientOnly>
  </div>
</template>

<style src="../facturas/invoice-print.css"></style>
