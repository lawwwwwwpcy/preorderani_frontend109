<script setup lang="ts">
withDefaults(defineProps<{ icon?: string; title: string; text?: string }>(), { icon: "search" })
</script>

<template>
  <div class="empty-state">
    <span><AppIcon :name="icon" :size="26" /></span>
    <div class="section-title" style="font-size:22px">{{ title }}</div>
    <p v-if="text">{{ text }}</p>
    <slot />
  </div>
</template>
