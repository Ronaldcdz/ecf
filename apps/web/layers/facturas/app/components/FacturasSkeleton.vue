<script setup lang="ts">
// What the list shows while it loads (S13): as many rows or cards as a page has, so the footer does not jump.
// One status region announces the loading. The grey bars are decoration: `USkeleton` marks each one as an
// alert, so they are hidden from assistive technology (same as servicios, ADR 0106).
import { INVOICES_PAGE_SIZE } from '@ecf/shared'
</script>

<template>
  <div role="status" aria-busy="true">
    <span class="sr-only">Cargando facturas</span>

    <div
      aria-hidden="true"
      class="hidden overflow-hidden rounded-lg border border-default md:block"
    >
      <div class="flex h-12 items-center gap-6 px-4">
        <USkeleton class="h-2.5 w-16" />
        <USkeleton class="h-2.5 w-14" />
        <USkeleton class="h-2.5 w-24" />
        <div class="flex-1" />
        <USkeleton class="h-2.5 w-14" />
        <USkeleton class="h-2.5 w-16" />
      </div>
      <div
        v-for="row in INVOICES_PAGE_SIZE"
        :key="row"
        class="flex h-13 items-center gap-6 border-t border-default px-4"
      >
        <USkeleton class="h-3 w-28" />
        <USkeleton class="h-3 w-20" />
        <USkeleton class="h-3 w-44" />
        <div class="flex-1" />
        <USkeleton class="h-3 w-24" />
        <USkeleton class="h-5 w-20" />
      </div>
    </div>

    <ul aria-hidden="true" class="flex flex-col gap-2 md:hidden">
      <li
        v-for="row in INVOICES_PAGE_SIZE"
        :key="row"
        class="flex flex-col gap-2.5 rounded-lg border border-default p-4"
      >
        <USkeleton class="h-4 w-3/4" />
        <USkeleton class="h-3 w-full" />
      </li>
    </ul>
  </div>
</template>
