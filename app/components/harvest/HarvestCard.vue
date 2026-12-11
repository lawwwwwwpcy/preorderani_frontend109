<script setup lang="ts">
import type { Harvest } from '~/types/harvest'
import { useHarvestStore } from '~/stores/harvest.store'
import { useReservationStore } from '~/stores/reservation.store'
import { useUserStore } from '~/stores/user.store'
import { formatDate } from '~/utils/date'
import { formatPeso } from '~/utils/currency'
import { initials } from '~/composables/useAuth'

const props = defineProps<{ harvest: Harvest; area?: 'public' | 'consumer' }>()
const harvests = useHarvestStore()
const reservations = useReservationStore()
const users = useUserStore()
const { store: auth, reserveLink } = useAuth()

const base = computed(() => (props.area === 'consumer' ? '/consumer' : ''))
const farmer = computed(() => users.byId(props.harvest.farmerId))
const available = computed(() => harvests.available(props.harvest))
const reserveTo = computed(() => reserveLink(props.harvest.id))
const reservable = computed(() => harvests.isReservable(props.harvest))
const activeReservation = computed(() => {
  const consumerId = auth.user?.id
  if (auth.role !== 'consumer' || !consumerId) return undefined
  return reservations.activeForConsumerAndHarvest(consumerId, props.harvest.id)
})
const label = computed(() => activeReservation.value
  ? 'View pre-order'
  : reservable.value ? 'Reserve' : harvests.displayStatus(props.harvest) === 'OUT OF STOCK' ? 'Sold out' : 'Closed')
const blockedReason = computed(() => (reservable.value && !reserveTo.value ? 'Only consumer accounts can reserve harvests.' : ''))
const openReservation = () => {
  if (activeReservation.value) {
    void navigateTo(`/consumer/reservations/${activeReservation.value.id}`)
  } else if (reserveTo.value) {
    void navigateTo(reserveTo.value)
  }
}
</script>

<template>
  <article class="harvest-card">
    <div class="harvest-image">
      <img :src="harvest.image" :alt="harvest.name" width="1200" height="800" loading="lazy" />
      <span class="fresh-label">Fresh harvest</span>
    </div>
    <div class="harvest-body">
      <div class="harvest-top">
        <div>
          <button type="button" class="farmer-link" @click="navigateTo(`${base}/farmers/${harvest.farmerId}`)">
            <span class="mini-avatar">{{ initials(farmer?.fullName ?? '?') }}</span>
            Sold by {{ farmer?.fullName ?? 'Unknown farmer' }}
          </button>
          <div class="card-title">{{ harvest.name }}</div>
        </div>
        <div class="price">{{ formatPeso(harvest.pricePerUnit) }}<span>/{{ harvest.unit }}</span></div>
      </div>
      <div class="meta">
        <span><AppIcon name="pin" :size="16" />{{ harvest.location }}</span>
        <span><AppIcon name="calendar" :size="16" />Harvest {{ formatDate(harvest.expectedDate) }}</span>
      </div>
      <div class="availability">
        <div>
          <span>{{ available }} {{ harvest.unit }} available</span>
          <span>{{ harvest.reservedQuantity }} reserved</span>
        </div>
        <AppProgress :value="(harvest.reservedQuantity / harvest.totalQuantity) * 100" />
      </div>
      <div class="card-actions">
        <AppButton variant="secondary" @click="navigateTo(`${base}/harvests/${harvest.id}`)">View details</AppButton>
        <AppButton :disabled="activeReservation ? false : !reservable || !reserveTo" :title="blockedReason" @click="openReservation">{{ label }}</AppButton>
      </div>
    </div>
  </article>
</template>
