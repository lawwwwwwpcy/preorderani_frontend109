<script setup lang="ts">
const props = defineProps<{ status: string }>()
const cls = computed(() => `status status-${props.status.toLowerCase().replaceAll(" ", "-")}`)
</script>

<template>
  <span :class="cls"><span class="status-dot" />{{ status }}</span>
</template>
