<script setup lang="ts">
import { useReviewStore } from '~/stores/review.store'
definePageMeta({ layout: 'consumer', middleware: ['consumer'] })
useHead({ title: 'Review your pre-order · PreOrderAni' })

const route = useRoute()
const reservation = useOwnReservation(computed(() => String(route.params.id)))
const reviews = useReviewStore()
const submitting = ref(false)
const reviewLoading = ref(false)
const formError = ref('')
const { success, error } = useToast()
const submittedReview = computed(() => reservation.value ? reviews.byReservation(reservation.value.id) : undefined)

const loadReviews = async () => {
  if (!reservation.value) return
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

const submitReview = async (input: { rating: number; comment: string }) => {
  if (!reservation.value || submitting.value) return
  submitting.value = true
  formError.value = ''
  try {
    await reviews.submit(reservation.value.id, input)
    success('Review submitted.')
    await navigateTo(`/consumer/reservations/${reservation.value.id}`)
  } catch (cause) {
    formError.value = cause instanceof Error ? cause.message : 'Could not submit your review.'
  } finally {
    submitting.value = false
  }
}
</script>

<template>
  <div v-if="reservation && reservation.status === 'COMPLETED'">
    <AppPageHeader back-to="/consumer/reservations" eyebrow="Reviews" title="Review your pickup" />
    <p v-if="reviewLoading" class="fine-print" role="status">Checking for an existing review…</p>
    <AppEmptyState
      v-else-if="submittedReview" icon="star" title="You’ve reviewed this pickup"
      text="Thanks for sharing your experience with other consumers."
    >
      <AppButton @click="navigateTo(`/consumer/reservations/${reservation.id}`)">View pre-order</AppButton>
    </AppEmptyState>
    <ReviewForm
      v-else :loading="submitting" :error="formError"
      @submit="submitReview" @cancel="navigateTo(`/consumer/reservations/${reservation.id}`)"
    />
  </div>
  <AppEmptyState
    v-else-if="reservation"
    icon="star"
    title="Review after pickup"
    text="You can review this pre-order after it has been marked completed."
  >
    <AppButton @click="navigateTo(`/consumer/reservations/${reservation.id}`)">View pre-order</AppButton>
  </AppEmptyState>
  <AppEmptyState v-else icon="search" title="Pre-order not found" text="This pre-order doesn’t exist or isn’t yours.">
    <AppButton @click="navigateTo('/consumer/reservations')">My reservations</AppButton>
  </AppEmptyState>
</template>
