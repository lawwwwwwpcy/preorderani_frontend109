<script setup lang="ts">
import { useDashboardStore } from '~/stores/dashboard.store'
import { useReservationStore } from '~/stores/reservation.store'
import { useUserStore } from '~/stores/user.store'
import type { Reservation } from '~/types/reservation'
import { initials } from '~/composables/useAuth'
import { formatMonthDay } from '~/utils/date'

definePageMeta({ layout: 'farmer', middleware: ['farmer'] })
useHead({ title: 'Overview · PreOrderAni' })

const { store: auth } = useAuth()
const dash = useDashboardStore()
const reservations = useReservationStore()
const users = useUserStore()

const me = computed(() => auth.user!)
const stats = computed(() => dash.farmerStats(me.value.id))
const live = computed(() => [...stats.value.readiness].sort((a, b) => a.expectedDate.localeCompare(b.expectedDate)))
const ready = computed(() => live.value.filter((h) => h.status === 'READY').length)
const reservedValue = computed(() => {
  const parts = Object.entries(stats.value.reservedByUnit).map(([unit, n]) => `${n} ${unit}`)
  return parts.length ? parts.join(' + ') : '0'
})
const consumerName = (reservation: Reservation) => reservation.consumerName
  ?? users.byId(reservation.consumerId)?.fullName
  ?? 'Unknown consumer'
// The harvest shown in the "Harvest readiness" card: the soonest one still in progress.
const focus = computed(() => live.value[0])
const focusConfirmed = computed(() => focus.value
  ? reservations.forHarvest(focus.value.id).filter((r) => ['CONFIRMED', 'READY'].includes(r.status)).length : 0)
</script>

<template>
  <div v-if="auth.user">
    <DashboardWelcome :first-name="me.fullName.split(' ')[0]!" subtitle="Here’s what is happening across your harvests today.">
      <template #action><AppButton icon="plus" @click="navigateTo('/farmer/harvests/create')">Post a harvest</AppButton></template>
    </DashboardWelcome>

    <div class="stats-grid farmer-stats">
      <DashboardStatCard icon="leaf" label="Posted harvests" :value="String(stats.postedHarvests)" :note="`${stats.upcomingHarvests.length} upcoming · ${ready} ready`" />
      <DashboardStatCard icon="bag" label="Reserved produce" :value="reservedValue" note="Across active harvests" tone="accent" />
      <DashboardStatCard icon="users" label="Pending requests" :value="String(stats.pendingRequests)" note="Needs your review" tone="warning" />
      <DashboardStatCard icon="check" label="Ready for pickup" :value="String(stats.readyForPickup)" note="Based on pre-order and harvest statuses" />
    </div>

    <div class="farmer-dashboard-grid">
      <section class="dashboard-section">
        <div class="section-row">
          <div>
            <div class="dash-title">Needs your attention</div>
            <p>Respond quickly so consumers can plan ahead.</p>
          </div>
          <AppButton variant="ghost" @click="navigateTo('/farmer/incoming')">View all</AppButton>
        </div>
        <p v-if="!stats.needsAttention.length">You’re all caught up. New requests will appear here.</p>
        <div class="attention-list">
          <div v-for="r in stats.needsAttention.slice(0, 3)" :key="r.id">
            <span class="avatar">{{ initials(consumerName(r)) }}</span>
            <div>
              <strong>{{ consumerName(r) }}</strong>
              <p>{{ r.quantity }} {{ r.unit }} of {{ r.cropName }}</p>
            </div>
            <time :datetime="r.createdAt">{{ formatMonthDay(r.createdAt) }}</time>
            <AppButton variant="secondary" @click="navigateTo(`/farmer/reservations/${r.id}`)">Review</AppButton>
          </div>
        </div>
      </section>
      <section class="dashboard-section quick-status">
        <div class="dash-title">Harvest readiness</div>
        <template v-if="focus">
          <img :src="focus.image" :alt="focus.name" width="1200" height="800" />
          <div>
            <span>{{ focus.name }}</span>
            <strong>{{ formatMonthDay(focus.expectedDate) }} · {{ focusConfirmed }} confirmed {{ focusConfirmed === 1 ? 'reservation' : 'reservations' }}</strong>
            <AppProgress :value="(focus.reservedQuantity / focus.totalQuantity) * 100" />
            <small>{{ focus.reservedQuantity }} of {{ focus.totalQuantity }} {{ focus.unit }} reserved</small>
          </div>
          <AppButton class="full" @click="navigateTo(`/farmer/harvests/${focus.id}/readiness`)">Manage readiness</AppButton>
        </template>
        <p v-else>No harvests in progress. Post a harvest to start taking reservations.</p>
      </section>
    </div>

    <DashboardSection title="Your upcoming harvests" subtitle="Availability across your active crop listings.">
      <template #action><AppButton variant="ghost" icon="arrow" @click="navigateTo('/farmer/harvests')">Manage all</AppButton></template>
      <HarvestTable v-if="live.length" :harvests="live.slice(0, 3)" />
      <p v-else>You have no active listings yet.</p>
    </DashboardSection>
  </div>
</template>
