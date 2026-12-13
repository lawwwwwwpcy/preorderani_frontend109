<script setup lang="ts">
defineProps<{ value: number }>()
</script>

<template>
  <div class="progress" role="progressbar" :aria-valuenow="Math.round(Math.min(value, 100))" aria-valuemin="0" aria-valuemax="100">
    <div class="progress-fill" :style="{ width: `${Math.min(Math.max(value, 0), 100)}%` }" />
  </div>
</template>
