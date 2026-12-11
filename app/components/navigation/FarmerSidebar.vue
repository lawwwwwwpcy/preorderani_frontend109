<script setup lang="ts">
import type { NavItem } from '~/types/navigation'
import { useAuthStore } from '~/stores/auth.store'
import { useDashboardStore } from '~/stores/dashboard.store'

defineProps<{ open: boolean }>()
defineEmits<{ (e: 'close'): void }>()

const auth = useAuthStore()
const dashboard = useDashboardStore()
// Badge is computed from real pending requests (never hardcoded).
const pending = computed(() => (auth.user ? dashboard.farmerStats(auth.user.id).pendingRequests : 0))

const items = computed<NavItem[]>(() => [
  { to: '/farmer/dashboard', icon: 'grid', label: 'Overview' },
  { to: '/farmer/harvests', icon: 'leaf', label: 'My harvests', exclude: ['/farmer/harvests/create'] },
  { to: '/farmer/incoming', icon: 'users', label: 'Reservations', badge: pending.value, match: ['/farmer/reservations'] },
  { to: '/farmer/harvests/create', icon: 'plus', label: 'Post a harvest', exact: true },
  { to: '/farmer/profile', icon: 'user', label: 'Profile & settings' },
])
</script>

<template>
  <DashboardSidebar role="farmer" :open="open" :items="items" profile-path="/farmer/profile" @close="$emit('close')" />
</template>
