<script setup lang="ts">
import type { Review } from '~/types/review'
import { useReviewStore } from '~/stores/review.store'
import { initials } from '~/composables/useAuth'

/** One review row. `showTitle` is on for product reviews and off for the farmer portfolio list (as in the prototype). */
const props = withDefaults(defineProps<{ review: Review; showTitle?: boolean; verifiedLabel?: string }>(), {
  showTitle: true, verifiedLabel: 'Verified purchase',
})
const reviews = useReviewStore()
const name = computed(() => reviews.displayName(props.review) ?? props.review.authorName)
</script>

<template>
  <div class="review-row">
    <span class="avatar">{{ initials(name) }}</span>
    <div>
      <div class="review-meta">
        <strong>{{ name }}</strong>
        <StarRating :rating="review.rating" />
        <small>{{ verifiedLabel }}</small>
      </div>
      <strong v-if="showTitle && review.title">{{ review.title }}</strong>
      <p v-if="review.body">{{ review.body }}</p>
    </div>
  </div>
</template>
