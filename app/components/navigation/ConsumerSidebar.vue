<script setup lang="ts">
import type { NavItem } from '~/types/navigation'

defineProps<{ open: boolean }>()
defineEmits<{ (e: 'close'): void }>()

const items: NavItem[] = [
  { to: '/consumer/dashboard', icon: 'grid', label: 'Overview' },
  { to: '/consumer/marketplace', icon: 'search', label: 'Browse harvests', match: ['/consumer/harvests', '/consumer/farmers', '/consumer/confirm'] },
  { to: '/consumer/reservations', icon: 'bag', label: 'My reservations', match: ['/consumer/payment', '/consumer/receipt', '/consumer/reviews'] },
  { to: '/consumer/profile', icon: 'user', label: 'Profile & settings' },
]
</script>

<template>
  <DashboardSidebar role="consumer" :open="open" :items="items" profile-path="/consumer/profile" @close="$emit('close')" />
</template>
