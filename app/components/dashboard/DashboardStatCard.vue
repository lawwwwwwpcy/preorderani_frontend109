<script setup lang="ts">
withDefaults(defineProps<{ icon: string; label: string; value: string; note: string; tone?: string }>(), { tone: '' })
</script>

<template>
  <div :class="['stat-card', tone]">
    <span class="stat-icon"><AppIcon :name="icon" /></span>
    <div>
      <span>{{ label }}</span>
      <strong>{{ value }}</strong>
      <small>{{ note }}</small>
    </div>
  </div>
</template>
