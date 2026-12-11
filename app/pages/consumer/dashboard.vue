<script setup lang="ts">
import { useDashboardStore } from '~/stores/dashboard.store'
import { useHarvestStore } from '~/stores/harvest.store'
import { useUserStore } from '~/stores/user.store'
import { daysUntil, formatMonthDay } from '~/utils/date'
import { formatPeso } from '~/utils/currency'

definePageMeta({ layout: 'consumer', middleware: ['consumer'] })
useHead({ title: 'Overview · PreOrderAni' })

const { store: auth } = useAuth()
const dash = useDashboardStore()
const harvests = useHarvestStore()
const users = useUserStore()

const me = computed(() => auth.user!)
const stats = computed(() => dash.consumerStats(me.value.id))
const feed = computed(() => dash.activityFeed(me.value.id, 'consumer', 3))

const nextNote = computed(() => {
  const n = stats.value.nextHarvest
  if (!n) return 'No upcoming pickups'
  const d = daysUntil(n.date)
  return `${n.name} · ${d > 1 ? `${d} days` : d === 1 ? '1 day' : d === 0 ? 'Today' : 'Date passed'}`
})
// Totals are kept per unit (kg, bundle...) so different units are never added together.
const reservedValue = computed(() => {
  const parts = Object.entries(stats.value.reservedByUnit).map(([unit, n]) => `${n} ${unit}`)
  return parts.length ? parts.join(' + ') : '0'
})
const farmsNote = computed(() => {
  const n = stats.value.farmCount
  return n ? `Across ${n} local ${n === 1 ? 'farm' : 'farms'}` : 'No active reservations'
})
const readySubtitle = computed(() => {
  const list = stats.value.readyReservations
  return list.length === 1
    ? `Your ${list[0]!.cropName.toLowerCase()} ${/s$/i.test(list[0]!.cropName) ? 'are' : 'is'} freshly harvested and waiting for you.`
    : 'Your harvests are freshly picked and waiting for you.'
})
const farmerName = (id: string) => users.byId(id)?.fullName ?? 'Unknown farmer'
</script>

<template>
  <div v-if="auth.user">
    <DashboardWelcome :first-name="me.fullName.split(' ')[0]!" subtitle="See what’s growing near you and keep track of your reservations.">
      <template #action>
        <AppButton icon="search" @click="navigateTo('/consumer/marketplace')">Browse harvests</AppButton>
      </template>
    </DashboardWelcome>

    <div class="stats-grid">
      <DashboardStatCard icon="bag" label="Active reservations" :value="String(stats.activeReservations)" :note="`${stats.readyForPickup} ready for pickup`" tone="accent" />
      <DashboardStatCard icon="calendar" label="Next harvest" :value="stats.nextHarvest ? formatMonthDay(stats.nextHarvest.date) : '—'" :note="nextNote" />
      <DashboardStatCard icon="leaf" label="Produce reserved" :value="reservedValue" :note="farmsNote" />
    </div>

    <DashboardSection v-if="stats.readyReservations.length" title="Ready for pickup" :subtitle="readySubtitle">
      <template #action><AppStatusBadge status="READY" /></template>
      <div style="display: grid; gap: 12px">
        <div v-for="r in stats.readyReservations" :key="r.id" class="pickup-card">
          <img :src="harvests.byId(r.harvestId)?.image ?? ''" :alt="r.cropName" width="1200" height="800" />
          <div class="pickup-info">
            <span>{{ farmerName(r.farmerId) }}’s harvest</span>
            <strong>{{ r.cropName }}</strong>
            <div class="meta">
              <span><AppIcon name="bag" :size="16" />{{ r.quantity }} {{ r.unit }} · {{ formatPeso(r.total) }}</span>
              <span><AppIcon name="pin" :size="16" />{{ harvests.byId(r.harvestId)?.location }}</span>
            </div>
          </div>
          <div class="pickup-action">
            <span>Ready now</span>
            <AppButton @click="navigateTo(`/consumer/reservations/${r.id}`)">View pickup details</AppButton>
          </div>
        </div>
      </div>
    </DashboardSection>

    <DashboardSection title="Upcoming harvests" subtitle="Fresh produce expected soon from local farmers.">
      <template #action><AppButton variant="ghost" icon="arrow" @click="navigateTo('/consumer/marketplace')">View all</AppButton></template>
      <div v-if="harvests.loadError" class="field-error" role="alert">
        <p>Harvest listings could not be loaded: {{ harvests.loadError }}</p>
        <AppButton :loading="harvests.loading" @click="harvests.load()">Retry</AppButton>
      </div>
      <HarvestGrid v-else-if="stats.upcoming.length" :harvests="stats.upcoming" area="consumer" compact />
      <p v-else>No harvests are open for reservation right now. Check back soon.</p>
    </DashboardSection>

    <DashboardSection title="Recent activity">
      <template #action><AppButton variant="ghost" @click="navigateTo('/consumer/reservations')">View reservations</AppButton></template>
      <DashboardActivity :items="feed" empty-text="No activity yet. Reserve a harvest to get started." />
    </DashboardSection>
  </div>
</template>
