<script setup lang="ts">
// The estado of an e-CF as a soft badge (ADR 0176), for the table and the cards.
// The text is always there, so the estado never depends on the color alone (WCAG).
import type { InvoiceStatus } from '@ecf/shared'
import { statusBadge } from '../facturas/invoice-list-view'

const props = defineProps<{ status: InvoiceStatus }>()
const badge = computed(() => statusBadge(props.status))
</script>

<template>
  <UBadge
    :label="badge.label"
    :color="badge.color"
    variant="subtle"
    size="sm"
  />
</template>
