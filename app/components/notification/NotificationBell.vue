<script setup lang="ts">
import { useNotificationStore } from '~/stores/notification.store'

const store = useNotificationStore()
const open = ref(false)
</script>

<template>
  <AppDropdown v-model:open="open" class="notification-center">
    <template #trigger="{ toggle }">
      <button
        type="button" class="notification" :aria-expanded="open"
        :aria-label="`Notifications${store.unreadCount ? `, ${store.unreadCount} unread` : ''}`"
        @click="toggle"
      >
        <AppIcon name="bell" />
        <span v-if="store.unreadCount > 0" class="notification-count">{{ Math.min(store.unreadCount, 9) }}</span>
      </button>
    </template>
    <NotificationDropdown @close="open = false" />
  </AppDropdown>
</template>
