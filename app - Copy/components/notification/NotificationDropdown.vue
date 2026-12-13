<script setup lang="ts">
import { formatDateTime } from '~/utils/date'
import type { AppNotification } from '~/types/notification'

const emit = defineEmits<{ (e: 'close'): void }>()
const { store, open } = useNotifications()

const iconFor = (kind: AppNotification['kind']) =>
  kind === 'harvest' ? 'leaf' : kind === 'payment' ? 'receipt' : kind === 'reservation' ? 'bag' : 'bell'

const onOpen = async (n: AppNotification) => {
  await open(n)
  emit('close')
}
</script>

<template>
  <div class="notification-panel">
    <div class="notification-head">
      <div>
        <strong>Notifications</strong>
        <span class="live-status"><i />Saved on this device</span>
      </div>
      <button v-if="store.unreadCount > 0" type="button" @click="store.markAllRead()">Mark all read</button>
    </div>
    <div class="notification-list">
      <template v-if="store.mine.length">
        <button
          v-for="n in store.mine" :key="n.id" type="button"
          :class="n.isRead ? 'notification-item' : 'notification-item unread'"
          @click="onOpen(n)"
        >
          <span :class="`notification-kind kind-${n.kind}`"><AppIcon :name="iconFor(n.kind)" :size="17" /></span>
          <span>
            <strong>{{ n.title }}</strong>
            <span>{{ n.message }}</span>
            <time>{{ formatDateTime(n.occurredAt) }}</time>
          </span>
          <i v-if="!n.isRead" class="unread-dot" />
        </button>
      </template>
      <div v-else class="notification-empty">
        <AppIcon name="bell" :size="28" />
        <strong>No notifications yet</strong>
        <span>Pre-order and harvest updates for this account will appear here.</span>
      </div>
    </div>
    <div class="notification-foot">
      These in-app notifications are saved in this browser and won’t appear on other devices.
    </div>
  </div>
</template>
