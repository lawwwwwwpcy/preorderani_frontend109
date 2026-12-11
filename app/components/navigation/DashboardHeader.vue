 nnnnnnn<script setup lang="ts">
import { initials } from '~/composables/useAuth'
import { useAuthStore } from '~/stores/auth.store'

defineEmits<{ (e: 'menu'): void }>()
const auth = useAuthStore()
const q = ref('')
// The header search is functional: it opens the role's harvest list filtered by the text.
const search = () => {
  const text = q.value.trim()
  const base = auth.role === 'farmer' ? '/farmer/harvests' : '/consumer/marketplace'
  navigateTo({ path: base, query: text ? { q: text } : {} })
}
</script>

<template>
  <header class="app-top">
    <AppButton variant="ghost" icon="menu" @click="$emit('menu')"><span class="sr-only">Menu</span></AppButton>
    <form class="top-search" role="search" @submit.prevent="search">
      <AppIcon name="search" :size="18" />
      <input v-model="q" placeholder="Search harvests, reservations..." aria-label="Search harvests" />
    </form>
    <NotificationBell />
    <div v-if="auth.user" class="top-user">
      <img v-if="auth.user.profileImage" :src="auth.user.profileImage" alt="" class="avatar avatar-image" />
      <span v-else class="avatar">{{ initials(auth.user.fullName) }}</span>
      <div>
        <strong>{{ auth.user.fullName }}</strong>
        <span>{{ auth.user.role === 'farmer' ? 'Farmer' : 'Consumer' }}</span>
      </div>
    </div>
  </header>
</template>
