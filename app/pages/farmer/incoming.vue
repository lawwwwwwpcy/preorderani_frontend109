<script setup lang="ts">
import type { ReservationStatus } from '~/types/reservation'
import { useReservationStore } from '~/stores/reservation.store'
import { useUserStore } from '~/stores/user.store'

definePageMeta({ layout: 'farmer', middleware: ['farmer'] })
useHead({ title: 'Incoming reservations · PreOrderAni' })

const { store: auth } = useAuth()
const reservations = useReservationStore()
const users = useUserStore()
const { error } = useToast()

type Tab = 'All' | 'Pending' | 'Confirmed' | 'Cancelled'
const tabs: Tab[] = ['All', 'Pending', 'Confirmed', 'Cancelled']
// "Confirmed" covers every request the farmer accepted (confirmed, ready and completed); each row shows its exact status.
const TAB_STATUS: Record<Exclude<Tab, 'All'>, ReservationStatus[]> = {
  Pending: ['PENDING'], Confirmed: ['CONFIRMED', 'READY', 'COMPLETED'], Cancelled: ['CANCELLED'],
}
const tab = ref<Tab>('All')
const search = ref('')
const harvestFilter = ref('All harvests')
const refreshing = ref(false)

const mine = computed(() => reservations.forFarmer(auth.user!.id))
const harvestNames = computed(() => [...new Set(mine.value.map((r) => r.cropName))].sort())
const inTab = (t: Tab) => mine.value.filter((r) => t === 'All' || TAB_STATUS[t].includes(r.status))
const rows = computed(() => inTab(tab.value).filter((r) => {
  if (harvestFilter.value !== 'All harvests' && r.cropName !== harvestFilter.value) return false
  const q = search.value.trim().toLowerCase()
  return !q || `${r.consumerName ?? users.byId(r.consumerId)?.fullName ?? ''} ${r.cropName}`.toLowerCase().includes(q)
}))

const refreshReservations = async () => {
  if (refreshing.value) return
  refreshing.value = true
  try {
    await reservations.refresh()
  } catch (cause) {
    error(cause instanceof Error ? cause.message : 'Could not refresh incoming reservations.')
  } finally {
    refreshing.value = false
  }
}

onMounted(refreshReservations)
</script>

<template>
  <div v-if="auth.user">
    <AppPageHeader title="Incoming reservations" subtitle="Review and manage consumer requests across your harvests.">
      <template #action>
        <AppButton variant="secondary" :loading="refreshing" @click="refreshReservations">Refresh requests</AppButton>
      </template>
    </AppPageHeader>
    <div class="tabs" role="tablist">
      <button v-for="t in tabs" :key="t" type="button" role="tab" :aria-selected="tab === t" :class="tab === t ? 'active' : ''" @click="tab = t">
        {{ t }}<span>{{ inTab(t).length }}</span>
      </button>
    </div>
    <div class="harvest-toolbar">
      <div class="search-field">
        <AppIcon name="search" />
        <input v-model="search" placeholder="Search consumer or crop..." aria-label="Search consumer or crop" />
      </div>
      <select v-model="harvestFilter" aria-label="Filter by harvest">
        <option>All harvests</option>
        <option v-for="n in harvestNames" :key="n">{{ n }}</option>
      </select>
    </div>
    <div v-if="rows.length" class="incoming-list">
      <IncomingReservation v-for="r in rows" :key="r.id" :reservation="r" />
    </div>
    <AppEmptyState v-else icon="users" title="No reservations here" text="Requests from consumers will appear here as they come in." />
  </div>
</template>
