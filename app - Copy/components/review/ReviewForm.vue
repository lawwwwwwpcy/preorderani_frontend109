<script setup lang="ts">
/** Review form matching the backend rating/comment fields. */
const props = defineProps<{ loading?: boolean; error?: string }>()
const emit = defineEmits<{
  (e: 'submit', v: { rating: number; comment: string }): void
  (e: 'cancel'): void
}>()

const rating = ref(0)
const hoverRating = ref(0)
const comment = ref('')
const ratingLabel = computed(() => ({
  0: 'Choose a star rating',
  1: 'Needs improvement',
  2: 'Fair',
  3: 'Good',
  4: 'Very good',
  5: 'Excellent',
}[rating.value]))
const submit = () => emit('submit', { rating: rating.value, comment: comment.value })
</script>

<template>
  <div class="content-card review-form-card">
    <header class="review-form-heading">
      <span class="review-form-icon"><AppIcon name="star" :size="21" /></span>
      <div>
        <span class="review-form-kicker">Verified pickup</span>
        <h2>Share your experience</h2>
        <p>Your feedback helps other consumers shop with confidence.</p>
      </div>
    </header>

    <section class="review-rating-panel" aria-label="Rate your order">
      <div class="review-rating-copy">
        <strong>How was your order?</strong>
        <span>{{ ratingLabel }}</span>
      </div>
      <div class="review-star-picker" role="radiogroup" aria-label="Choose a rating">
        <button
          v-for="star in 5" :key="star" type="button"
          :class="{ selected: star <= rating, preview: hoverRating > 0 && star <= hoverRating }"
          role="radio" :aria-checked="star === rating" :aria-label="`${star} star${star > 1 ? 's' : ''}`" @click="rating = star"
          @mouseenter="hoverRating = star" @mouseleave="hoverRating = 0"
        >★</button>
      </div>
      <div class="review-rating-meta">
        <span>{{ rating ? `${rating} of 5 stars` : 'Select one to continue' }}</span>
        <span>One review per completed pre-order</span>
      </div>
    </section>

    <div class="review-comment">
      <AppTextarea v-model="comment" label="Your review" placeholder="How was the freshness, quality, and pickup experience?" />
      <div class="review-privacy-note"><AppIcon name="info" :size="15" /><span>Your profile name will appear with your review.</span></div>
      <div v-if="props.error" class="review-submit-error" role="alert">
        <AppIcon name="info" :size="16" /><span>{{ props.error }}</span>
      </div>
    </div>

    <footer class="review-form-actions">
      <span>Thank you for supporting local farmers.</span>
      <div>
        <AppButton variant="ghost" :disabled="props.loading" @click="emit('cancel')">Cancel</AppButton>
        <AppButton :disabled="rating === 0" :loading="props.loading" icon="star" @click="submit">Publish review</AppButton>
      </div>
    </footer>
  </div>
</template>

<style scoped>
.review-form-card {
  position: relative;
  overflow: hidden;
  padding: clamp(22px, 4vw, 34px);
  border-radius: 18px;
  background: linear-gradient(155deg, #fff 0%, #fbfdfb 100%);
  box-shadow: var(--shadow-sm);
}

.review-form-card::before {
  position: absolute;
  inset: 0 0 auto;
  height: 4px;
  background: linear-gradient(90deg, var(--green), #9bc49f 72%, #f0d98a);
  content: "";
}

.review-form-heading {
  display: flex;
  align-items: center;
  gap: 16px;
  padding-bottom: 23px;
}

.review-form-icon {
  display: grid;
  width: 52px;
  height: 52px;
  flex: none;
  place-items: center;
  border: 1px solid #d6e8d9;
  border-radius: 16px;
  background: var(--green-pale);
  color: var(--green);
}

.review-form-kicker {
  color: var(--green);
  font-size: 10px;
  font-weight: 800;
  letter-spacing: .12em;
  text-transform: uppercase;
}

.review-form-heading h2 {
  margin: 3px 0 2px;
  color: var(--green-dark);
  font-family: "Fraunces", serif;
  font-size: 24px;
  line-height: 1.2;
}

.review-form-heading p {
  margin: 0;
  font-size: 12px;
}

.review-rating-panel {
  display: grid;
  grid-template-columns: minmax(0, 1fr) auto;
  align-items: center;
  gap: 10px 20px;
  margin-bottom: 22px;
  padding: 18px 20px 13px;
  border: 1px solid #dceade;
  border-radius: 14px;
  background: linear-gradient(110deg, var(--green-pale), #fff 78%);
}

.review-rating-copy {
  display: grid;
  gap: 4px;
}

.review-rating-copy strong {
  color: var(--green-dark);
  font-size: 14px;
}

.review-rating-copy span {
  color: var(--muted);
  font-size: 12px;
}

.review-star-picker {
  display: flex;
  gap: 5px;
}

.review-star-picker button {
  display: grid;
  width: 39px;
  height: 39px;
  place-items: center;
  border: 1px solid transparent;
  border-radius: 11px;
  background: rgba(255, 255, 255, .8);
  color: #cbd2cc;
  cursor: pointer;
  font-size: 25px;
  line-height: 1;
  transition: background .16s ease, color .16s ease, transform .16s ease, border-color .16s ease;
}

.review-star-picker button:hover,
.review-star-picker button.preview,
.review-star-picker button.selected {
  transform: translateY(-2px);
  border-color: #f0dc9f;
  background: #fffaf0;
  color: #d99a22;
}

.review-star-picker button:focus-visible {
  outline: 2px solid var(--green);
  outline-offset: 2px;
}

.review-rating-meta {
  display: flex;
  grid-column: 1 / -1;
  justify-content: space-between;
  padding-top: 10px;
  border-top: 1px solid rgba(45, 106, 79, .1);
  color: var(--muted);
  font-size: 10px;
}

.review-comment {
  display: grid;
  gap: 10px;
}

.review-privacy-note {
  display: flex;
  align-items: center;
  gap: 7px;
  color: var(--muted);
  font-size: 11px;
}

.review-privacy-note :deep(svg) {
  color: var(--green);
}

.review-submit-error {
  display: flex;
  align-items: flex-start;
  gap: 8px;
  padding: 11px 12px;
  border: 1px solid #f1cfcd;
  border-radius: 10px;
  background: var(--error-pale);
  color: #a43632;
  font-size: 12px;
}

.review-submit-error :deep(svg) {
  flex: none;
}

.review-form-actions {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  margin-top: 22px;
  padding-top: 17px;
  border-top: 1px solid var(--line);
}

.review-form-actions > span {
  color: var(--muted);
  font-size: 11px;
}

.review-form-actions > div {
  display: flex;
  justify-content: flex-end;
  gap: 8px;
}

@media (max-width: 560px) {
  .review-form-heading {
    align-items: flex-start;
  }

  .review-form-icon {
    width: 44px;
    height: 44px;
    border-radius: 13px;
  }

  .review-form-heading h2 {
    font-size: 21px;
  }

  .review-rating-panel {
    grid-template-columns: 1fr;
    gap: 13px;
    padding-inline: 15px;
  }

  .review-star-picker button {
    width: 42px;
    height: 42px;
  }

  .review-rating-meta {
    gap: 10px;
    font-size: 9px;
  }

  .review-form-actions {
    align-items: stretch;
    flex-direction: column;
  }

  .review-form-actions > div {
    justify-content: space-between;
  }
}
</style>
