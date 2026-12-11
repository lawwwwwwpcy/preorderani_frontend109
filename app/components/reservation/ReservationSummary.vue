<script setup lang="ts">
/** The harvest thumbnail block plus its summary lines, shared by confirm, payment, receipt and details. */
export interface SummaryLine { label: string; value: string; total?: boolean }
defineProps<{ image: string; imageAlt: string; eyebrow: string; title: string; sub?: string; subIcon?: string; lines?: SummaryLine[] }>()
</script>

<template>
  <div>
    <div class="summary-harvest">
      <img :src="image" :alt="imageAlt" width="1200" height="800" />
      <div>
        <span>{{ eyebrow }}</span>
        <strong>{{ title }}</strong>
        <small v-if="sub"><AppIcon v-if="subIcon" :name="subIcon" :size="14" /> {{ sub }}</small>
      </div>
    </div>
    <div v-if="lines?.length" class="summary-lines">
      <div v-for="l in lines" :key="l.label" :class="l.total ? 'total' : ''">
        <span>{{ l.label }}</span>
        <strong>{{ l.value }}</strong>
      </div>
    </div>
    <slot />
  </div>
</template>
