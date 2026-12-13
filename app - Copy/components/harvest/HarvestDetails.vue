<script setup lang="ts">
import { useHarvestStore } from '~/stores/harvest.store'
import { useReservationStore } from '~/stores/reservation.store'
import { useUserStore } from '~/stores/user.store'
import { useReviewStore } from '~/stores/review.store'
import { initials } from '~/composables/useAuth'
import { formatDateLong, formatMonthDay } from '~/utils/date'
import { formatPeso } from '~/utils/currency'

/** Harvest detail screen. Used by /harvests/[id] (public) and /consumer/harvests/[id]. */
const props = defineProps<{ harvestId: string; area: 'public' | 'consumer' }>()
const harvests = useHarvestStore()
const reservations = useReservationStore()
const users = useUserStore()
const reviews = useReviewStore()
const route = useRoute()
const { store: auth } = useAuth()
const reviewLoading = ref(false)
const reviewError = ref('')

const base = computed(() => (props.area === 'consumer' ? '/consumer' : ''))
const h = computed(() => harvests.byId(props.harvestId))
// Cancelled listings are not visible to consumers.
const visible = computed(() => !!h.value && harvests.marketplace.some((x) => x.id === h.value!.id))
const farmer = computed(() => (h.value ? users.byId(h.value.farmerId) : undefined))
const available = computed(() => (h.value ? harvests.available(h.value) : 0))
const reservable = computed(() => !!h.value && harvests.isReservable(h.value))
const activeReservation = computed(() => {
  const consumerId = auth.user?.id
  if (auth.role !== 'consumer' || !consumerId) return undefined
  return reservations.activeForConsumerAndHarvest(consumerId, props.harvestId)
})
const unitWord = computed(() => (h.value?.unit === 'kg' ? 'kilogram' : h.value?.unit ?? ''))

// The quantity can never exceed what is available.
const clamp = (n: number) => Math.max(1, Math.min(available.value, Math.floor(n) || 1))
const quantity = ref(1)
watch(
  [() => props.harvestId, available],
  () => { quantity.value = available.value ? clamp(Number(route.query.qty) || 10) : 0 },
  { immediate: true },
)
const total = computed(() => Math.round(quantity.value * (h.value?.pricePerUnit ?? 0) * 100) / 100)
const harvestReviews = computed(() => reviews.forHarvest(props.harvestId))
const loadReviews = async () => {
  if (!h.value) return
  reviewLoading.value = true
  reviewError.value = ''
  try {
    await reviews.loadForHarvest(h.value.id, h.value.farmerId)
  } catch (cause) {
    reviewError.value = cause instanceof Error ? cause.message : 'Could not load harvest reviews.'
  } finally {
    reviewLoading.value = false
  }
}
onMounted(loadReviews)
watch(() => props.harvestId, loadReviews)

const buttonLabel = computed(() => {
  if (activeReservation.value) return 'View pre-order'
  if (reservable.value) return 'Continue to reservation'
  return harvests.displayStatus(h.value!) === 'OUT OF STOCK' ? 'Sold out' : 'Closed'
})
const target = computed(() => `/consumer/confirm/${props.harvestId}?qty=${quantity.value}`)
const canReserve = computed(() => reservable.value && !activeReservation.value && (!auth.isAuthenticated || auth.role === 'consumer'))
const goReserve = () => {
  if (activeReservation.value) {
    void navigateTo(`/consumer/reservations/${activeReservation.value.id}`)
    return
  }
  if (!canReserve.value) return
  void navigateTo(auth.isAuthenticated ? target.value : `/login?redirect=${encodeURIComponent(target.value)}`)
}
const reservationNotice = computed(() => activeReservation.value
  ? 'You already have an active pre-order for this harvest. You can place another after it is completed or cancelled.'
  : reservable.value
    ? (auth.isAuthenticated && auth.role === 'farmer' ? 'Only consumer accounts can reserve harvests.' : 'No payment needed now. The farmer will confirm your request.')
    : 'This harvest is not accepting reservations.')
</script>

<template>
  <div v-if="h && visible && farmer">
    <AppPageHeader :back-to="`${base}/marketplace`" :title="h.name" :subtitle="`${farmer.fullName} · ${h.location}`" />
    <div class="detail-layout">
      <div>
        <div class="detail-image">
          <img :src="h.image" :alt="h.name" width="1200" height="800" />
          <span class="fresh-label">Harvesting {{ formatMonthDay(h.expectedDate) }}</span>
        </div>
        <div class="content-card">
          <div class="dash-title">About this harvest</div>
          <p>{{ h.description || 'The farmer has not added a description yet.' }}</p>
          <p v-if="h.announcement"><strong>Note from the farmer:</strong> {{ h.announcement }}</p>
          <div class="farmer-card">
            <span class="avatar large">{{ initials(farmer.fullName) }}</span>
            <div>
              <span>Your farmer</span>
              <strong>{{ farmer.fullName }}</strong>
              <small>
                <AppIcon name="pin" :size="14" /> {{ farmer.location || h.location }}<template v-if="farmer.farmingExperience"> · {{ farmer.farmingExperience }} of farming</template>
              </small>
            </div>
            <AppButton variant="secondary" @click="navigateTo(`${base}/farmers/${farmer.id}`)">View farmer</AppButton>
          </div>
        </div>
        <div class="content-card reviews-card">
          <div class="dash-title">Customer reviews</div>
          <p v-if="reviewLoading">Loading reviews…</p>
          <p v-else-if="reviewError" class="field-error" role="alert">{{ reviewError }}</p>
          <p v-else-if="!harvestReviews.length">No reviews yet for this harvest.</p>
          <ReviewCard v-for="review in harvestReviews" :key="review.id" :review="review" :show-title="false" />
        </div>
      </div>
      <aside class="reserve-card">
        <div class="reserve-price">
          <strong>{{ formatPeso(h.pricePerUnit) }}</strong>
          <span>per {{ unitWord }}</span>
        </div>
        <div class="fact-grid">
          <div>
            <AppIcon name="calendar" />
            <span>Expected harvest<strong>{{ formatDateLong(h.expectedDate) }}</strong></span>
          </div>
          <div>
            <AppIcon name="pin" />
            <span>Pickup location<strong>{{ h.location }}</strong></span>
          </div>
        </div>
        <div class="stock-summary">
          <div>
            <span>Availability</span>
            <strong>{{ available }} {{ h.unit }} remaining</strong>
          </div>
          <AppProgress :value="(h.reservedQuantity / h.totalQuantity) * 100" />
          <div>
            <small>{{ h.reservedQuantity }} {{ h.unit }} reserved</small>
            <small>{{ h.totalQuantity }} {{ h.unit }} total</small>
          </div>
        </div>
        <div class="quantity-block">
          <span class="field-label">How much would you like?</span>
          <div class="quantity-control">
            <AppButton variant="light" icon="minus" :disabled="!reservable || quantity <= 1" @click="quantity = clamp(quantity - 1)"><span class="sr-only">Decrease</span></AppButton>
            <div>
              <strong>{{ quantity }}</strong>
              <span>{{ h.unit }}</span>
            </div>
            <AppButton variant="light" icon="plus" :disabled="!reservable || quantity >= available" @click="quantity = clamp(quantity + 1)"><span class="sr-only">Increase</span></AppButton>
          </div>
          <small>Maximum {{ available }} {{ h.unit }} available</small>
        </div>
        <div class="total-row">
          <span>Estimated total</span>
          <strong>{{ formatPeso(total) }}</strong>
        </div>
        <AppButton class="full" :disabled="!canReserve && !activeReservation" @click="goReserve">{{ buttonLabel }}</AppButton>
        <p class="fine-print">{{ reservationNotice }}</p>
      </aside>
    </div>
  </div>
  <AppEmptyState v-else icon="search" title="Harvest not found" text="This harvest doesn’t exist or is no longer listed.">
    <AppButton @click="navigateTo(`${base}/marketplace`)">Browse harvests</AppButton>
  </AppEmptyState>
</template>
