import { defineStore } from "pinia"
import type { Review } from "~/types/review"
import { reviewService, type ReviewInput } from "~/services/reviewService"
import { useAuthStore } from "./auth.store"
import { useReservationStore } from "./reservation.store"

export const useReviewStore = defineStore("review", {
  state: () => ({ items: [] as Review[], farmerAverages: {} as Record<string, number> }),
  getters: {
    forHarvest: (state) => (harvestId: string) => state.items.filter((review) => review.harvestId === harvestId),
    forFarmer: (state) => (farmerId: string) => state.items.filter((review) => review.farmerId === farmerId),
    byReservation: (state) => (reservationId: string) => state.items.find((review) => review.reservationId === reservationId),
    displayName: () => (review: Review) => review.authorName,
    averageForFarmer: (state) => (farmerId: string): number | null => {
      const savedAverage = state.farmerAverages[farmerId]
      if (savedAverage !== undefined) return savedAverage
      const reviews = state.items.filter((review) => review.farmerId === farmerId)
      return reviews.length
        ? reviews.reduce((sum, review) => sum + review.rating, 0) / reviews.length
        : null
    },
  },
  actions: {
    async loadForFarmer(farmerId: string) {
      const result = await reviewService.byFarmer(farmerId)
      this.items = [...this.items.filter((review) => review.farmerId !== farmerId), ...result.reviews]
      if (result.averageRating !== undefined) this.farmerAverages[farmerId] = result.averageRating
    },
    async loadForHarvest(harvestId: string, farmerId: string) {
      const result = await reviewService.byHarvest(harvestId, farmerId)
      this.items = [...this.items.filter((review) => review.harvestId !== harvestId), ...result.reviews]
    },
    async submit(reservationId: string, input: ReviewInput) {
      const reservation = useReservationStore().own(reservationId, "consumer")
      if (reservation.status !== "COMPLETED") throw new Error("You can review a pre-order after pickup is completed.")
      if (!Number.isInteger(input.rating) || input.rating < 1 || input.rating > 5) throw new Error("Choose a rating from 1 to 5 stars.")
      if (this.byReservation(reservation.id)) throw new Error("A review already exists for this pre-order.")
      const user = useAuthStore().requireUser("consumer")
      const review = await reviewService.create(reservation, input, user.fullName)
      this.items.push(review)
      delete this.farmerAverages[review.farmerId]
      return review
    },
  },
})
