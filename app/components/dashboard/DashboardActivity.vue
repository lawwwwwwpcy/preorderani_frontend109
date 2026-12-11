<script setup lang="ts">
import type { ActivityFeedItem } from '~/stores/dashboard.store'
import { formatActivityTime } from '~/utils/date'
defineProps<{ items: ActivityFeedItem[]; emptyText?: string }>()
</script>

<template>
  <div class="activity-list">
    <p v-if="!items.length">{{ emptyText ?? 'No activity yet.' }}</p>
    <div v-for="a in items" :key="a.id" class="activity">
      <span><AppIcon :name="a.icon" /></span>
      <div>
        <strong>{{ a.title }}</strong>
        <p>{{ a.text }}</p>
      </div>
      <time :datetime="a.at">{{ formatActivityTime(a.at) }}</time>
    </div>
  </div>
</template>
