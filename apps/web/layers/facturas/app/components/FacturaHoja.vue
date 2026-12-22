<script setup lang="ts">
import { NOT_ASSIGNED_TEXT } from '../facturas/invoice-document'
import type { DocumentSheet } from '../facturas/invoice-sheets'

// One printed sheet of the invoice (T6, S1, S6, S8–S10), as approved in
// design/vista-previa-factura/01-hoja-sobria.html and 03-hoja-pagina-2.html (ADR 0208).
// Layout: informe-tecnico-e-cf-v1.0.pdf §18.2 (pp. 29–33). Every text comes formatted from the
// document model (invoice-document.ts, invoice-sheets.ts); this component only places it.
// `light`: a sheet is black on white even in dark mode, like the paper (main.css, ADR 0208).
// Size: 204 × 264 = 816 × 1056 px = 8.5 × 11 in, Carta (ADR 0203), with a 48 px (p-12) margin.
defineProps<{ sheet: DocumentSheet }>()
</script>

<template>
  <article
    class="invoice-sheet light relative flex h-264 w-204 flex-col overflow-hidden bg-default p-12 font-sans text-sheet-sm text-highlighted tabular-nums"
    :aria-label="sheet.pageText"
  >
    <!-- Not-valid mark on every sheet, one text per state (S8, ADR 0205). -->
    <p class="mb-3.5 rounded border border-warning bg-warning/10 px-2.5 py-1.5 text-center font-semibold text-warning">
      {{ sheet.header.mark }}
    </p>

    <!-- Full header on every sheet (S10, ADR 0206): issuer and date on the left, e-CF on the right (§18.2.1). -->
    <header class="flex items-start gap-6 border-b-2 border-inverted pb-3.5">
      <div class="min-w-0 flex-1">
        <template v-if="sheet.header.issuer.tradeName">
          <p class="text-lg leading-tight font-bold">{{ sheet.header.issuer.tradeName }}</p>
          <p class="text-xs font-semibold">{{ sheet.header.issuer.legalName }}</p>
        </template>
        <p
          v-else
          class="text-lg leading-tight font-bold"
        >
          {{ sheet.header.issuer.legalName }}
        </p>
        <dl class="mt-1.5">
          <div class="flex gap-2">
            <dt class="w-28 shrink-0 text-muted">RNC</dt>
            <dd class="font-medium">{{ sheet.header.issuer.rnc }}</dd>
          </div>
          <div class="flex gap-2">
            <dt class="w-28 shrink-0 text-muted">Dirección</dt>
            <dd class="font-medium">{{ sheet.header.issuer.address }}</dd>
          </div>
          <div class="flex gap-2">
            <dt class="w-28 shrink-0 text-muted">Municipio</dt>
            <dd class="font-medium">{{ sheet.header.issuer.municipality }}</dd>
          </div>
          <div class="flex gap-2">
            <dt class="w-28 shrink-0 text-muted">Provincia</dt>
            <dd class="font-medium">{{ sheet.header.issuer.province }}</dd>
          </div>
          <div class="flex gap-2">
            <dt class="w-28 shrink-0 text-muted">Fecha de emisión</dt>
            <dd class="font-medium">{{ sheet.header.issueDate }}</dd>
          </div>
        </dl>
      </div>

      <div class="w-65 text-right">
        <p class="text-sheet-md leading-tight font-bold">{{ sheet.header.typeName }}</p>
        <dl class="mt-1.5">
          <div class="flex items-baseline justify-end gap-2">
            <dt class="text-muted">e-NCF</dt>
            <dd
            v-if="sheet.header.encf"
            class="text-sm font-bold tracking-wide"
          >
            {{ sheet.header.encf }}
          </dd>
          <!-- A draft has no e-NCF yet (ADR 0055). -->
          <dd
            v-else
            class="font-medium text-muted italic"
          >
            {{ NOT_ASSIGNED_TEXT }}
          </dd>
          </div>
          <!-- Sequence expiry: e-CF 31 only. -->
          <div
            v-if="sheet.header.sequenceExpiry"
            class="flex justify-end gap-2"
          >
            <dt class="text-muted">Fecha de vencimiento</dt>
            <dd
              class="font-medium"
              :class="{ 'text-muted italic': sheet.header.sequenceExpiry === NOT_ASSIGNED_TEXT }"
            >
              {{ sheet.header.sequenceExpiry }}
            </dd>
          </div>
        </dl>
      </div>
    </header>

    <section
      v-if="sheet.header.buyer"
      class="mt-3 border-b border-accented py-2.5"
      aria-label="Comprador"
    >
      <h3 class="mb-0.5 text-sheet-xs font-semibold tracking-wider text-muted uppercase">Cliente</h3>
      <p class="text-xs font-semibold">{{ sheet.header.buyer.name }}</p>
      <p>{{ sheet.header.buyer.documentLabel }} {{ sheet.header.buyer.document }}</p>
    </section>

    <!-- Lines (§18.2.2, p. 31): "E" on the left of an exempt description; descriptions clamp to two rows (ADR 0209). -->
    <table
      class="mt-3 w-full border-collapse"
      aria-label="Detalle de bienes o servicios"
    >
      <thead>
        <tr class="border-b-2 border-inverted text-sheet-xs tracking-wide text-default uppercase">
          <th scope="col" class="p-1.5 text-right font-semibold">Cantidad</th>
          <th scope="col" class="p-1.5 text-left font-semibold">Descripción</th>
          <th scope="col" class="p-1.5 text-left font-semibold">Unidad</th>
          <th scope="col" class="p-1.5 text-right font-semibold">Precio</th>
          <th scope="col" class="p-1.5 text-right font-semibold">ITBIS</th>
          <th scope="col" class="p-1.5 text-right font-semibold">Valor</th>
        </tr>
      </thead>
      <tbody>
        <tr
          v-for="(line, index) in sheet.lines"
          :key="index"
          class="border-b border-default align-top"
        >
          <td class="px-1.5 py-1.25 text-right whitespace-nowrap">{{ line.quantity }}</td>
          <td class="w-11/25 px-1.5 py-1.25">
            <div class="flex gap-1">
              <span class="w-3 shrink-0 font-bold">
                <abbr
                  v-if="line.exempt"
                  title="Exento"
                  class="no-underline"
                >E</abbr>
              </span>
              <span class="line-clamp-2">{{ line.description }}</span>
            </div>
          </td>
          <td class="px-1.5 py-1.25">{{ line.unit }}</td>
          <td class="px-1.5 py-1.25 text-right whitespace-nowrap">{{ line.price }}</td>
          <td class="px-1.5 py-1.25 text-right whitespace-nowrap">{{ line.itbis }}</td>
          <td class="px-1.5 py-1.25 text-right whitespace-nowrap">{{ line.amount }}</td>
        </tr>
      </tbody>
    </table>

    <p
      v-if="sheet.continuesText"
      class="mt-auto pt-3 text-right text-muted italic"
    >
      {{ sheet.continuesText }}
    </p>

    <!-- Last sheet only: QR box and totals (S9, ADR 0204). -->
    <div
      v-if="sheet.totals"
      class="mt-auto flex items-end gap-6 pt-4"
    >
      <div class="flex flex-1 items-end gap-3">
        <!-- QR (§18.2.3, pp. 32–33): 22 × 22 mm (83 px) plus 3 mm (11 px) per side = 105 px (size-26.25);
             2 cm from the paper edge = 76 px = 48 px sheet margin + 28 px (ml-7). -->
        <div
          class="ml-7 grid size-26.25 shrink-0 place-items-center rounded border-2 border-dashed border-accented p-2.75 text-center text-sheet-2xs text-muted"
          role="img"
          aria-label="Espacio reservado para el código QR"
        >
          Código QR — disponible en la Fase 3
        </div>
        <dl class="text-sheet-xs">
          <dt class="text-muted">Código de seguridad</dt>
          <dd class="mb-1 text-muted">—</dd>
          <dt class="text-muted">Fecha de firma</dt>
          <dd class="mb-1 text-muted">—</dd>
        </dl>
      </div>

      <table
        class="w-70 border-collapse"
        aria-label="Totales"
      >
        <tbody>
          <tr>
            <td class="py-0.75">Subtotal gravado</td>
            <td class="py-0.75 text-right font-medium">{{ sheet.totals.taxed }}</td>
          </tr>
          <tr>
            <td class="py-0.75">Subtotal exento</td>
            <td class="py-0.75 text-right font-medium">{{ sheet.totals.exempt }}</td>
          </tr>
          <tr>
            <td class="py-0.75">Total ITBIS</td>
            <td class="py-0.75 text-right font-medium">{{ sheet.totals.itbis }}</td>
          </tr>
          <tr class="border-t-2 border-inverted text-sm font-bold">
            <td class="pt-1.5">Total</td>
            <td class="pt-1.5 text-right">RD$ {{ sheet.totals.total }}</td>
          </tr>
        </tbody>
      </table>
    </div>

    <footer class="mt-3 flex justify-between border-t border-default pt-2 text-sheet-xs text-muted">
      <span>{{ sheet.footerText }}</span>
      <span>{{ sheet.pageText }}</span>
    </footer>
  </article>
</template>
