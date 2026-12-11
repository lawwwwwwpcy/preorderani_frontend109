<script setup lang="ts">
/** "dashboard-section" with its title row; the right side of the row is the `action` slot. */
defineProps<{ title: string; subtitle?: string }>()
</script>

<template>
  <section class="dashboard-section">
    <div class="section-row">
      <div>
        <div class="dash-title">{{ title }}</div>
        <p v-if="subtitle">{{ subtitle }}</p>
      </div>
      <slot name="action" />
    </div>
    <slot />
  </section>
</template>
