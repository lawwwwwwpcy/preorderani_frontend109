<script setup lang="ts">
import type { Harvest } from '~/types/harvest'
import { useHarvestStore } from '~/stores/harvest.store'

definePageMeta({ layout: 'farmer', middleware: ['farmer'] })
useHead({ title: 'My harvests · PreOrderAni' })

const { store: auth } = useAuth()
const harvests = useHarvestStore()
const route = useRoute()

type Tab = 'Active' | 'Completed' | 'Cancelled'
const tabs: Tab[] = ['Active', 'Completed', 'Cancelled']
const TAB_STATUS: Record<Tab, Harvest['status'][]> = { Active: ['UPCOMING', 'READY'], Completed: ['COMPLETED'], Cancelled: ['CANCELLED'] }
const tab = ref<Tab>(tabs.includes(route.query.tab as Tab) ? (route.query.tab as Tab) : 'Active')
const search = ref(String(route.query.q ?? ''))
// The header search sends ?q=... even when this page is already open.
watch(() => route.query.q, (q) => { search.value = String(q ?? '') })
const statusFilter = ref('All statuses')

const mine = computed(() => harvests.byFarmer(auth.user!.id).sort((a, b) => a.expectedDate.localeCompare(b.expectedDate)))
const inTab = (t: Tab) => mine.value.filter((h) => TAB_STATUS[t].includes(h.status))
const rows = computed(() => inTab(tab.value).filter((h) => {
  if (search.value.trim() && !`${h.name} ${h.location}`.toLowerCase().includes(search.value.trim().toLowerCase())) return false
  return statusFilter.value === 'All statuses' || harvests.displayStatus(h).toLowerCase() === statusFilter.value.toLowerCase()
}))
// Sold-out listings that can be reopened with new stock.
const soldOut = computed(() => mine.value.filter((h) => harvests.displayStatus(h) === 'OUT OF STOCK'))
</script>

<template>
  <div v-if="auth.user">
    <AppPageHeader title="My harvests" subtitle="Track quantities, reservations, and crop readiness.">
      <template #action><AppButton icon="plus" @click="navigateTo('/farmer/harvests/create')">Post a harvest</AppButton></template>
    </AppPageHeader>
    <div class="tabs" role="tablist">
      <button v-for="t in tabs" :key="t" type="button" role="tab" :aria-selected="tab === t" :class="tab === t ? 'active' : ''" @click="tab = t">
        {{ t }}<span>{{ inTab(t).length }}</span>
      </button>
    </div>
    <div class="harvest-toolbar">
      <div class="search-field">
        <AppIcon name="search" />
        <input v-model="search" placeholder="Search your harvests..." aria-label="Search your harvests" />
      </div>
      <select v-model="statusFilter" aria-label="Filter by status">
        <option>All statuses</option>
        <option>Upcoming</option>
        <option>Ready</option>
        <option>Out of stock</option>
      </select>
    </div>
    <template v-if="tab === 'Active'">
      <div v-for="h in soldOut" :key="h.id" class="stock-alert">
        <img :src="h.image" :alt="h.name" width="1200" height="800" />
        <div>
          <AppStatusBadge status="OUT OF STOCK" />
          <strong>{{ h.name }}</strong>
          <p>All {{ h.totalQuantity }} {{ h.unit }} have been reserved. Add new stock to reopen pre-orders.</p>
        </div>
        <AppButton icon="plus" @click="navigateTo(`/farmer/harvests/${h.id}/restock`)">Restock product</AppButton>
      </div>
    </template>
    <div v-if="harvests.loadError" class="field-error" role="alert">
      <p>Harvest listings could not be loaded: {{ harvests.loadError }}</p>
      <AppButton :loading="harvests.loading" @click="harvests.load()">Retry</AppButton>
    </div>
    <HarvestTable v-else-if="rows.length" :harvests="rows" />
    <div v-else class="empty-state">
      <span><AppIcon name="leaf" :size="32" /></span>
      <div class="dash-title">{{ search || statusFilter !== 'All statuses' ? 'No matching harvests' : `${tab} harvests` }}</div>
      <p>{{ search || statusFilter !== 'All statuses' ? 'Try a different search or status.' : `Your ${tab.toLowerCase()} harvest listings will appear here.` }}</p>
      <AppButton v-if="tab === 'Active' && !search && statusFilter === 'All statuses'" icon="plus" @click="navigateTo('/farmer/harvests/create')">Post a harvest</AppButton>
    </div>
  </div>
</template>
