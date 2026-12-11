<script setup lang="ts">
import { useHarvestStore } from '~/stores/harvest.store'
import { useReservationStore } from '~/stores/reservation.store'
import { useUserStore } from '~/stores/user.store'
import { useReviewStore } from '~/stores/review.store'
import { initials } from '~/composables/useAuth'
import { formatDateLong, formatMonthDayLong } from '~/utils/date'
import { formatPeso } from '~/utils/currency'

/** Farmer portfolio. Used by /farmers/[id] (public) and /consumer/farmers/[id]. Every figure is computed from real data. */
const props = defineProps<{ farmerId: string; area: 'public' | 'consumer' }>()
const users = useUserStore()
const harvests = useHarvestStore()
const reservations = useReservationStore()
const reviews = useReviewStore()
const reviewLoading = ref(false)
const reviewError = ref('')

const base = computed(() => (props.area === 'consumer' ? '/consumer' : ''))
const farmer = computed(() => { const u = users.byId(props.farmerId); return u?.role === 'farmer' ? u : undefined })
const firstName = computed(() => farmer.value?.fullName.split(' ')[0] ?? '')
const area = computed(() => farmer.value?.location?.split(',')[0]?.trim() || 'the countryside')

/** Listings consumers can see for this farmer (open for reservation or ready for pickup). */
const listings = computed(() => harvests.byFarmer(props.farmerId).filter((h) => ['UPCOMING', 'READY'].includes(h.status))
  .sort((a, b) => a.expectedDate.localeCompare(b.expectedDate)))
const posted = computed(() => harvests.byFarmer(props.farmerId).filter((h) => h.status !== 'CANCELLED'))
const completed = computed(() => reservations.forFarmer(props.farmerId).filter((r) => r.status === 'COMPLETED').length)
const cancelled = computed(() => reservations.forFarmer(props.farmerId).filter((r) => r.status === 'CANCELLED').length)
const pickupRate = computed(() => (completed.value + cancelled.value ? Math.round((completed.value / (completed.value + cancelled.value)) * 100) : null))
const mainCrops = computed(() => [...new Set(posted.value.map((h) => h.name))].join(', ') || 'No crops posted yet')
const nextHarvest = computed(() => listings.value.find((h) => h.status === 'UPCOMING')?.expectedDate)
const firstListing = computed(() => listings.value[0])
const memberSince = computed(() => (farmer.value?.createdAt ? new Date(farmer.value.createdAt).getFullYear() : ''))
const farmerReviews = computed(() => reviews.forFarmer(props.farmerId))
const averageRating = computed(() => reviews.averageForFarmer(props.farmerId))

const loadReviews = async () => {
  reviewLoading.value = true
  reviewError.value = ''
  try {
    await reviews.loadForFarmer(props.farmerId)
  } catch (cause) {
    reviewError.value = cause instanceof Error ? cause.message : 'Could not load farmer reviews.'
  } finally {
    reviewLoading.value = false
  }
}
onMounted(loadReviews)
watch(() => props.farmerId, loadReviews)
</script>

<template>
  <div v-if="farmer">
    <AppPageHeader
      :back-to="`${base}/marketplace`" eyebrow="Farmer portfolio" :title="`Meet ${farmer.fullName}`"
      subtitle="Get to know the farmer behind your food before you pre-order."
    />
    <div class="farmer-profile-hero">
      <div class="farmer-cover" />
      <div class="farmer-profile-main">
        <img v-if="farmer.profileImage" :src="farmer.profileImage" :alt="`${farmer.fullName} profile photo`" class="farmer-profile-avatar farmer-profile-avatar-image" />
        <span v-else class="farmer-profile-avatar">{{ initials(farmer.fullName) }}</span>
        <div class="farmer-identity">
          <div>
            <div class="farmer-name">
              {{ farmer.fullName }}
              <span v-if="farmer.verified"><AppIcon name="check" :size="13" /> Verified farmer</span>
            </div>
            <p><AppIcon name="pin" :size="15" /> {{ farmer.location || 'Location not set' }} · Member since {{ memberSince }}</p>
          </div>
          <AppButton icon="bag" :disabled="!firstListing" @click="firstListing && navigateTo(`${base}/harvests/${firstListing.id}`)">View available harvest</AppButton>
        </div>
        <div class="farmer-metrics">
          <div>
            <strong>{{ averageRating === null ? '—' : averageRating.toFixed(1) }}</strong>
            <span>average rating</span>
            <small>{{ farmerReviews.length }} {{ farmerReviews.length === 1 ? 'review' : 'reviews' }}</small>
          </div>
          <div><strong>{{ completed }}</strong><span>completed orders</span><small>{{ pickupRate !== null ? `${pickupRate}% successful pickups` : 'No pickups yet' }}</small></div>
          <div><strong>{{ farmer.farmingExperience || '—' }}</strong><span>farming experience</span><small>{{ farmer.farmName || 'Local farmer' }}</small></div>
          <div><strong>{{ posted.length }}</strong><span>{{ posted.length === 1 ? 'harvest posted' : 'harvests posted' }}</span><small>{{ listings.length }} open now</small></div>
        </div>
      </div>
    </div>
    <div class="farmer-portfolio-grid">
      <div>
        <section class="content-card">
          <span class="kicker">About the farm</span>
          <div class="dash-title">Growing with care in {{ area }}</div>
          <p>{{ farmer.bio || `${firstName} hasn’t added a farm story yet.` }}</p>
          <div v-if="farmer.verified" class="farm-practices">
            <span><AppIcon name="leaf" /> Naturally grown</span>
            <span><AppIcon name="users" /> Family operated</span>
            <span><AppIcon name="check" /> Quality checked</span>
          </div>
        </section>
        <section class="content-card">
          <div class="section-row">
            <div>
              <div class="dash-title">{{ firstName }}’s available harvests</div>
              <p>Reserve directly from their next harvest.</p>
            </div>
            <AppStatusBadge v-if="listings.length" status="UPCOMING" />
          </div>
          <p v-if="!listings.length">No harvests are open for reservation right now.</p>
          <div v-for="h in listings" :key="h.id" class="portfolio-product">
            <img :src="h.image" :alt="h.name" width="1200" height="800" />
            <div>
              <span>Harvesting {{ formatMonthDayLong(h.expectedDate) }}</span>
              <strong>{{ h.name }}</strong>
              <small>{{ harvests.available(h) }} {{ h.unit }} available · {{ h.location }}</small>
            </div>
            <div class="portfolio-price"><strong>{{ formatPeso(h.pricePerUnit) }}</strong><span>/{{ h.unit }}</span></div>
            <AppButton @click="navigateTo(`${base}/harvests/${h.id}`)">View product</AppButton>
          </div>
        </section>
        <section class="content-card reviews-card">
          <div class="section-row">
            <div>
              <div class="dash-title">Customer reviews</div>
              <p v-if="averageRating !== null"><StarRating :rating="averageRating" /> {{ averageRating.toFixed(1) }} average</p>
            </div>
          </div>
          <p v-if="reviewLoading">Loading reviews…</p>
          <p v-else-if="reviewError" class="field-error" role="alert">{{ reviewError }}</p>
          <p v-else-if="!farmerReviews.length">No reviews yet.</p>
          <ReviewCard v-for="review in farmerReviews" :key="review.id" :review="review" :show-title="false" />
        </section>
      </div>
      <aside>
        <div class="content-card portfolio-contact">
          <div class="dash-title">Farm information</div>
          <div><AppIcon name="pin" /><span>Farm location<strong>{{ farmer.location || 'Not set' }}</strong></span></div>
          <div><AppIcon name="calendar" /><span>Next harvest<strong>{{ nextHarvest ? formatDateLong(nextHarvest) : 'None scheduled' }}</strong></span></div>
          <div><AppIcon name="leaf" /><span>Main crops<strong>{{ mainCrops }}</strong></span></div>
          <div><AppIcon name="check" /><span>Verification<strong>{{ farmer.verified ? 'Identity verified' : 'Not verified yet' }}</strong></span></div>
        </div>
        <div v-if="farmer.verified" class="tip-card">
          <AppIcon name="check" />
          <div><strong>Identity verified</strong><p>{{ firstName }}’s identity and farm location have been checked by PreOrderAni.</p></div>
        </div>
      </aside>
    </div>
  </div>
  <AppEmptyState v-else icon="users" title="Farmer not found" text="This farmer profile doesn’t exist.">
    <AppButton @click="navigateTo(`${base}/marketplace`)">Browse harvests</AppButton>
  </AppEmptyState>
</template>
