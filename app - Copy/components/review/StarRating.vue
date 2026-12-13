<script setup lang="ts">
/** Read-only stars (rounded to the nearest whole star), as in the prototype's "★★★★★" rows. */
const props = defineProps<{ rating: number }>()
const full = computed(() => Math.max(0, Math.min(5, Math.round(props.rating))))
</script>

<template>
  <span class="stars" :aria-label="`${rating} out of 5 stars`" role="img">{{ '★'.repeat(full) }}{{ '☆'.repeat(5 - full) }}</span>
</template>
