<script setup lang="ts">
import { formatEyebrowDate, greetingFor } from '~/utils/date'
/** "Tuesday, October 13 / Good morning, Ana" header; the date and greeting come from the clock. */
defineProps<{ firstName: string; subtitle: string }>()
const now = ref(new Date())
</script>

<template>
  <AppPageHeader :eyebrow="formatEyebrowDate(now)" :title="`${greetingFor(now)}, ${firstName}`" :subtitle="subtitle">
    <template #action><slot name="action" /></template>
  </AppPageHeader>
</template>
