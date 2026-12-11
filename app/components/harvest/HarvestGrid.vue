<script setup lang="ts">
import type { Harvest } from '~/types/harvest'

/** Card grid with the original "No harvests found" empty state. */
defineProps<{ harvests: Harvest[]; area: 'public' | 'consumer'; compact?: boolean; showClear?: boolean }>()
defineEmits<{ (e: 'clear'): void }>()
</script>

<template>
  <div v-if="harvests.length" :class="['card-grid', compact ? 'compact-cards' : 'market-grid']">
    <HarvestCard v-for="h in harvests" :key="h.id" :harvest="h" :area="area" />
  </div>
  <div v-else class="empty-state">
    <span><AppIcon name="search" :size="32" /></span>
    <div class="dash-title">No harvests found</div>
    <p>Try another crop, location, or clear your filters.</p>
    <AppButton v-if="showClear" variant="secondary" @click="$emit('clear')">Clear filters</AppButton>
  </div>
</template>
