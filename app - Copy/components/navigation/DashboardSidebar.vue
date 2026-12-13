<script setup lang="ts">
import { initials } from '~/composables/useAuth'
import type { NavItem } from '~/types/navigation'

const props = defineProps<{ open: boolean; role: 'consumer' | 'farmer'; items: NavItem[]; profilePath: string }>()
const emit = defineEmits<{ (e: 'close'): void }>()
const route = useRoute()
const { store, logout } = useAuth()

const under = (path: string, prefix: string) => path === prefix || path.startsWith(prefix + '/')
const isActive = (i: NavItem) => {
  if (i.exact) return route.path === i.to
  if (i.exclude?.some((p) => under(route.path, p))) return false
  return [i.to, ...(i.match ?? [])].some((p) => under(route.path, p))
}

const go = async (to: string) => { emit('close'); await navigateTo(to) }
</script>

<template>
  <aside :class="open ? 'sidebar open' : 'sidebar'" aria-label="Main navigation">
    <div class="side-logo">
      <AppLogo compact />
      <AppButton variant="ghost" icon="close" @click="emit('close')"><span class="sr-only">Close</span></AppButton>
    </div>
    <div class="role-label">{{ props.role === 'consumer' ? 'Consumer portal' : 'Farmer portal' }}</div>
    <nav>
      <button v-for="i in items" :key="i.to" type="button" :class="isActive(i) ? 'active' : ''" @click="go(i.to)">
        <AppIcon :name="i.icon" />
        <span>{{ i.label }}</span>
        <b v-if="i.badge">{{ i.badge }}</b>
      </button>
    </nav>
    <div class="side-spacer" />
    <div v-if="store.user" class="role-toggle">
      <span>Signed in as</span>
      <button type="button" @click="go(profilePath)">
        <img v-if="store.user.profileImage" :src="store.user.profileImage" alt="" class="avatar avatar-image" />
        <span v-else class="avatar">{{ initials(store.user.fullName) }}</span>
        <div>
          <strong>{{ store.user.fullName }}</strong>
          <small>{{ store.user.accountId }}</small>
        </div>
        <AppIcon name="chevron" :size="16" />
      </button>
    </div>
    <button type="button" class="logout" @click="logout">
      <AppIcon name="logout" />
      <span>Log out</span>
    </button>
  </aside>
</template>
