<script setup lang="ts">
defineProps<{ eyebrow?: string; title: string; subtitle?: string; backTo?: string }>()
</script>

<template>
  <div class="page-header">
    <div>
      <button v-if="backTo" type="button" class="breadcrumb" @click="navigateTo(backTo)">‹ Back</button>
      <span v-if="eyebrow" class="kicker">{{ eyebrow }}</span>
      <div class="page-title">{{ title }}</div>
      <p v-if="subtitle">{{ subtitle }}</p>
    </div>
    <slot name="action" />
  </div>
</template>
