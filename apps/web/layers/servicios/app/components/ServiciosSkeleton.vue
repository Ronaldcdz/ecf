<script setup lang="ts">
// What the list shows while it loads (ADR 0106): rows on wide screens, cards on phones.
// One status region announces the loading to screen readers (`aria-busy` and the hidden text).
// The grey bars are decoration: `USkeleton` marks each one as an alert, so they are hidden
// from assistive technology, or a screen reader would repeat "cargando" for every bar.
const ROWS = 8
</script>

<template>
  <div role="status" aria-busy="true">
    <span class="sr-only">Cargando servicios</span>

    <div
      aria-hidden="true"
      class="hidden overflow-hidden rounded-lg border border-default md:block"
    >
      <div class="flex h-11 items-center gap-6 bg-elevated px-4">
        <USkeleton class="h-2.5 w-28" />
        <USkeleton class="h-2.5 w-20" />
        <USkeleton class="h-2.5 w-16" />
        <USkeleton class="h-2.5 w-20" />
      </div>
      <div
        v-for="row in ROWS"
        :key="row"
        class="flex h-13 items-center gap-6 border-t border-default px-4"
      >
        <USkeleton class="h-3 w-40" />
        <USkeleton class="h-3 w-32" />
        <USkeleton class="h-3 w-44" />
        <USkeleton class="h-3 w-24" />
        <div class="flex-1" />
        <USkeleton class="h-3 w-16" />
      </div>
    </div>

    <ul aria-hidden="true" class="flex flex-col gap-2 md:hidden">
      <li
        v-for="row in ROWS"
        :key="row"
        class="flex flex-col gap-2 rounded-lg border border-default p-4"
      >
        <USkeleton class="h-4 w-3/4" />
        <USkeleton class="h-3 w-1/2" />
        <USkeleton class="h-3 w-1/3" />
      </li>
    </ul>
  </div>
</template>
