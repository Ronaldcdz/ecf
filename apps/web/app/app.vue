<script setup lang="ts">
import { es } from '@nuxt/ui/locale'

// Spanish labels for Nuxt UI's built-in buttons ("Colapsar barra lateral", "Cambiar a modo claro").
useHead({ htmlAttrs: { lang: es.code } })
// What search engines show under the link; every page shares it.
useSeoMeta({
  description:
    'Demo para emitir y gestionar facturas electrónicas (e-CF) en República Dominicana, con datos simulados.',
})
</script>

<template>
  <UApp :locale="es">
    <NuxtRouteAnnouncer />
    <NuxtLayout>
      <NuxtPage />
    </NuxtLayout>
  </UApp>
</template>
