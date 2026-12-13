<script setup lang="ts">
defineProps<{ compact?: boolean }>()
</script>

<template>
  <div :class="compact ? 'logo-wrap logo-compact' : 'logo-wrap'">
    <img src="/preorderani-logo.png" alt="PreOrderAni" width="1200" height="800" />
  </div>
</template>
