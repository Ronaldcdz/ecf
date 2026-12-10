<script setup lang="ts">
// The bar above the list. The filters arrive with T7 (ADRs 0174, 0178), to the left of this button.
</script>

<template>
  <div class="flex items-center justify-end gap-2">
    <!-- "Nueva" on phones and "Nueva factura" from md up, like the design. -->
    <UButton icon="i-lucide-plus" to="/facturas/nueva">
      <span class="md:hidden">Nueva</span>
      <span class="hidden md:inline">Nueva factura</span>
    </UButton>
  </div>
</template>
