<script setup lang="ts">
// Placeholder of the invoice list until its story; "Nueva factura" opens from here (ADRs 0040, 0154).
definePageMeta({ title: 'Facturas' })
useHead({ title: 'Facturas' })
</script>

<template>
  <UEmpty
    icon="i-lucide-construction"
    title="Aquí verás tus facturas"
    description="La lista de facturas está en construcción."
    :actions="[
      { label: 'Nueva factura', icon: 'i-lucide-plus', to: '/facturas/nueva' },
    ]"
  />
</template>
