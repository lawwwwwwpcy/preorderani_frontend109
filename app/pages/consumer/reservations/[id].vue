<script setup lang="ts">
import { useHarvestStore } from '~/stores/harvest.store'
import { usePaymentStore } from '~/stores/payment.store'
import { useReservationStore } from '~/stores/reservation.store'
import { useReviewStore } from '~/stores/review.store'
import { useUserStore } from '~/stores/user.store'
import { initials } from '~/composables/useAuth'
import { formatDateLong } from '~/utils/date'
import { formatPeso } from '~/utils/currency'

definePageMeta({ layout: 'consumer', middleware: ['consumer'] })
useHead({ title: 'Reservation details · PreOrderAni' })

const route = useRoute()
const id = computed(() => String(route.params.id))
const reservation = useOwnReservation(id)
const reservations = useReservationStore()
const harvests = useHarvestStore()
const payments = usePaymentStore()
const reviews = useReviewStore()
const users = useUserStore()
const { success, error } = useToast()

const r = computed(() => reservation.value!)
const harvest = computed(() => harvests.byId(r.value.harvestId))
const farmer = computed(() => users.byId(r.value.farmerId))
const farmerName = computed(() => farmer.value?.fullName ?? 'Unknown farmer')
const first = computed(() => farmerName.value.split(' ')[0]!)
const payment = computed(() => payments.byReservation(id.value))
const submittedReview = computed(() => reviews.byReservation(id.value))
const reviewLoading = ref(false)
const canCancel = computed(() => reservations.canCancel(r.value) && payments.loaded && !payment.value)
const cancellationBlockMessage = computed(() => !payments.loaded
  ? `Payment records could not be verified${payments.loadError ? `: ${payments.loadError}` : ''}. Reload before cancelling.`
  : payment.value
    ? 'A payment record exists for this reservation. Cancellation is disabled; contact the farmer to arrange cancellation or a refund.'
    : '')
const when = (s: 'PENDING' | 'CONFIRMED') => r.value.history.find((h) => h.status === s)?.at
  ?? (r.value.status === s ? r.value.updatedAt : undefined)
const canPay = computed(() => ['CONFIRMED', 'READY'].includes(r.value.status) && !payment.value)
const phone = computed(() => farmer.value?.contactNumber ?? '')
const callHref = computed(() => phone.value ? `tel:${phone.value.replace(/[^+\d]/g, '')}` : '')
const copyPhone = async () => {
  if (!phone.value) {
    error('The farmer phone number is not available.')
    return
  }
  if (!navigator.clipboard?.writeText) {
    error('Copying is not supported by this browser. You can select the phone number to copy it manually.')
    return
  }
  try {
    await navigator.clipboard.writeText(phone.value.trim())
    success('Farmer phone number copied.')
  } catch (cause) {
    error(cause instanceof Error ? `Could not copy the phone number. ${cause.message}` : 'Could not copy the phone number.')
  }
}

const title = computed(() => (r.value.status === 'READY' ? 'Pickup details' : 'Reservation details'))
const subtitle = computed(() => ({
  READY: `Your ${r.value.cropName.toLowerCase()} ${/s$/i.test(r.value.cropName) ? 'are' : 'is'} ready—arrange pickup directly with ${first.value}.`,
  PENDING: `Waiting for ${first.value} to confirm your request.`,
  CONFIRMED: 'Your quantity is secured. Check this page for status updates.',
  COMPLETED: 'Pickup completed. Thank you for supporting local farmers.',
  CANCELLED: 'This reservation was cancelled.',
}[r.value.status]))
const nextStep = computed(() => ({
  PENDING: ['Next step: the farmer confirms', `Once ${first.value} confirms, your quantity is secured. You can submit full payment details after confirmation.`],
  CONFIRMED: ['Next step: harvest ready', 'Your order is confirmed. You can pay the full order total now.'],
  COMPLETED: ['Pre-order completed', submittedReview.value ? 'Thanks for sharing your experience.' : 'Your pickup is complete. You can now review this pre-order.'],
  CANCELLED: ['This reservation is closed', 'The reserved quantity was released. You can browse other harvests any time.'],
  READY: ['', ''],
}[r.value.status]))

const loadReviews = async () => {
  if (!reservation.value || reservation.value.status !== 'COMPLETED') return
  reviewLoading.value = true
  try {
    await reviews.loadForHarvest(reservation.value.harvestId, reservation.value.farmerId)
  } catch (cause) {
    error(cause instanceof Error ? cause.message : 'Could not check for an existing review.')
  } finally {
    reviewLoading.value = false
  }
}
onMounted(loadReviews)

const cancelOpen = ref(false)
const cancelling = ref(false)
const cancelDialogBody = computed(() => payment.value
  ? 'A payment record exists for this reservation. Contact the farmer to arrange cancellation or a refund instead of removing the reservation.'
  : 'This permanently removes the reservation and releases its quantity. This action cannot be undone.')
const confirmCancel = async () => {
  if (cancelling.value) return
  cancelling.value = true
  try {
    await reservations.cancel(id.value, 'consumer', {
      loaded: payments.loaded,
      hasPaymentRecord: Boolean(payment.value),
    })
    success('Reservation cancelled and removed. The app does not process refunds.')
    await navigateTo('/consumer/reservations')
  } catch (e) {
    error(e instanceof Error ? e.message : 'Could not cancel this reservation.')
  } finally {
    cancelOpen.value = false
    cancelling.value = false
  }
}
</script>

<template>
  <div v-if="reservation">
    <AppPageHeader back-to="/consumer/reservations" :eyebrow="`Reservation #${r.id}`" :title="title" :subtitle="subtitle">
      <template #action><AppStatusBadge :status="r.status" /></template>
    </AppPageHeader>
    <div class="detail-layout reservation-detail">
      <div>
        <div v-if="r.status === 'READY'" class="ready-banner">
          <span><AppIcon name="check" :size="28" /></span>
          <div>
            <strong>Your harvest is ready for pickup</strong>
            <p>Please contact {{ first }} to agree on a pickup time.</p>
          </div>
        </div>
        <div v-else class="content-card info-card">
          <span><AppIcon name="check" /></span>
          <div>
            <strong>{{ nextStep[0] }}</strong>
            <p>{{ nextStep[1] }}</p>
          </div>
        </div>

        <div class="content-card">
          <div class="dash-title">Reservation summary</div>
          <ReservationSummary
            :image="harvest?.image ?? ''" :image-alt="r.cropName" :eyebrow="r.status === 'READY' ? 'Freshly harvested' : `${farmerName}’s harvest`"
            :title="r.cropName" :sub="`${r.quantity} ${r.unit} · ${formatPeso(r.pricePerUnit)} per ${r.unit}`"
            :lines="[
              { label: 'Estimated total', value: formatPeso(r.total) },
              { label: 'Reserved on', value: formatDateLong(r.createdAt) },
              ...(when('CONFIRMED') ? [{ label: 'Confirmed on', value: formatDateLong(when('CONFIRMED')!) }] : []),
              { label: 'Payment status', value: payment?.status ?? 'No payment record' },
              ...(harvest ? [{ label: 'Expected harvest', value: formatDateLong(harvest.expectedDate) }] : []),
            ]"
          />
          <div v-if="canPay || payment || canCancel || r.status === 'COMPLETED'" class="form-actions">
            <AppButton v-if="canCancel" variant="ghost" @click="cancelOpen = true">Cancel reservation</AppButton>
            <AppButton v-if="payment" variant="secondary" icon="receipt" @click="navigateTo(`/consumer/receipt/${r.id}`)">View receipt</AppButton>
            <AppButton v-if="canPay" icon="receipt" @click="navigateTo(`/consumer/payment/${r.id}`)">Submit full payment details</AppButton>
            <AppButton
              v-if="r.status === 'COMPLETED' && !submittedReview" icon="star"
              :disabled="reviewLoading" @click="navigateTo(`/consumer/reviews/${r.id}`)"
            >{{ reviewLoading ? 'Checking review…' : 'Leave a review' }}</AppButton>
            <span v-else-if="r.status === 'COMPLETED' && submittedReview" class="fine-print" role="status">Review submitted — thank you.</span>
          </div>
          <p v-if="reservations.canCancel(r) && !canCancel" class="fine-print" role="status">
            {{ cancellationBlockMessage }}
          </p>
        </div>

      </div>
      <aside>
        <div class="content-card contact-card">
          <div class="dash-title">{{ r.status === 'READY' ? 'Arrange your pickup' : 'Farmer contact' }}</div>
          <div class="farmer-card">
            <span class="avatar large">{{ initials(farmerName) }}</span>
            <div>
              <span>Your farmer</span>
              <strong>{{ farmerName }}</strong>
            </div>
          </div>
          <div class="contact-line">
            <span>Phone</span>
            <div class="contact-phone">
              <strong>{{ phone || 'Not provided' }}</strong>
              <AppButton v-if="phone" variant="secondary" icon="copy" @click="copyPhone">Copy number</AppButton>
            </div>
          </div>
          <div class="contact-line">
            <span>Pickup area</span>
            <strong>{{ harvest?.location }}</strong>
          </div>
          <div class="contact-actions">
            <a v-if="phone" class="btn btn-primary full" :href="callHref"><AppIcon name="phone" :size="18" />Call farmer</a>
            <AppButton v-else class="full" disabled>Call farmer</AppButton>
          </div>
          <p class="fine-print">Call opens your device’s phone app when supported. Copy the number to call or message the farmer outside PreOrderAni. Agree on a pickup time directly.</p>
        </div>
        <div class="tip-card">
          <AppIcon name="leaf" />
          <div>
            <strong>Bring your own bag</strong>
            <p>Help reduce waste when collecting your produce.</p>
          </div>
        </div>
      </aside>
    </div>

    <AppConfirmDialog
      :open="cancelOpen" title="Cancel this reservation?" :body="cancelDialogBody"
      confirm-label="Cancel and remove" danger :loading="cancelling" @confirm="confirmCancel" @close="cancelOpen = false"
    />
  </div>
  <AppEmptyState v-else icon="search" title="Reservation not found" text="This reservation doesn’t exist or isn’t yours.">
    <AppButton @click="navigateTo('/consumer/reservations')">My reservations</AppButton>
  </AppEmptyState>
</template>
