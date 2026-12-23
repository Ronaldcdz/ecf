<script setup lang="ts">
// What the list shows while it loads (S13): as many rows or cards as a page has, so the footer does not jump.
// One status region announces the loading; the grey bars are decoration, hidden from assistive technology
// (same as servicios, ADR 0106). They are plain elements with the classes of `USkeleton`: 75 components only
// to paint them made phones slow (ADR 0229).
import { INVOICES_PAGE_SIZE } from '@ecf/shared'

const bar = 'animate-pulse rounded-md bg-elevated'
</script>

<template>
  <div role="status" aria-busy="true">
    <span class="sr-only">Cargando facturas</span>

    <div
      aria-hidden="true"
      class="hidden overflow-hidden rounded-lg border border-default md:block"
    >
      <div class="flex h-12 items-center gap-6 px-4">
        <div :class="bar" class="h-2.5 w-16" />
        <div :class="bar" class="h-2.5 w-14" />
        <div :class="bar" class="h-2.5 w-24" />
        <div class="flex-1" />
        <div :class="bar" class="h-2.5 w-14" />
        <div :class="bar" class="h-2.5 w-16" />
      </div>
      <div
        v-for="row in INVOICES_PAGE_SIZE"
        :key="row"
        class="flex h-13 items-center gap-6 border-t border-default px-4"
      >
        <div :class="bar" class="h-3 w-28" />
        <div :class="bar" class="h-3 w-20" />
        <div :class="bar" class="h-3 w-44" />
        <div class="flex-1" />
        <div :class="bar" class="h-3 w-24" />
        <div :class="bar" class="h-5 w-20" />
      </div>
    </div>

    <ul aria-hidden="true" class="flex flex-col gap-2 md:hidden">
      <li
        v-for="row in INVOICES_PAGE_SIZE"
        :key="row"
        class="flex flex-col gap-2.5 rounded-lg border border-default p-4"
      >
        <div :class="bar" class="h-4 w-3/4" />
        <div :class="bar" class="h-3 w-full" />
      </li>
    </ul>
  </div>
</template>
