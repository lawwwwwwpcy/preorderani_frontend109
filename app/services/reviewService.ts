import type { Reservation } from "~/types/reservation"
import type { Review } from "~/types/review"
import { apiRequest, isRecord } from "./apiClient"

export interface ReviewInput {
  rating: number
  comment: string
}

interface ReviewContext {
  farmerId?: string
  harvestId?: string
  reservation?: Reservation
  authorName?: string
}

interface ReviewList {
  reviews: Review[]
  averageRating?: number
}

function record(value: unknown): Record<string, unknown> | undefined {
  return isRecord(value) ? value : undefined
}

function firstValue(source: Record<string, unknown>, ...keys: string[]): unknown {
  for (const key of keys) {
    if (source[key] !== undefined && source[key] !== null) return source[key]
  }
  return undefined
}

function nested(source: Record<string, unknown>, ...keys: string[]): Record<string, unknown> | undefined {
  for (const key of keys) {
    const value = record(source[key])
    if (value) return value
  }
  return undefined
}

function stringValue(value: unknown): string | undefined {
  if (typeof value === "string" && value.trim()) return value.trim()
  if (typeof value === "number" && Number.isFinite(value)) return String(value)
  return undefined
}

function numericValue(value: unknown): number | undefined {
  if (typeof value === "number" && Number.isFinite(value)) return value
  if (typeof value === "string" && value.trim() && Number.isFinite(Number(value))) return Number(value)
  return undefined
}

function numericId(id: string, label: string): number {
  const parsed = Number(id)
  if (!Number.isSafeInteger(parsed) || parsed <= 0) throw new Error(`The ${label} ID is invalid.`)
  return parsed
}

function mapReview(payload: unknown, context: ReviewContext): Review {
  const wrapper = record(payload)
  const review = wrapper ? nested(wrapper, "review", "data") ?? wrapper : undefined
  if (!review) throw new Error("The backend returned an invalid review.")
  const preOrder = nested(review, "pre_order", "preOrder", "reservation")
  const consumer = nested(review, "consumer", "user", "author")
  const harvest = nested(review, "harvest")
  const preOrderHarvest = preOrder ? nested(preOrder, "harvest") : undefined
  const id = stringValue(firstValue(review, "review_id", "id"))
  const rating = numericValue(firstValue(review, "rating", "review_rating"))
  const body = stringValue(firstValue(review, "comment", "review_comment", "body", "review_body")) ?? ""
  if (!id || rating === undefined) {
    throw new Error("The backend review response is missing its ID or rating.")
  }

  const reservationId = stringValue(firstValue(review, "pre_order_id", "reservation_id"))
    ?? (preOrder ? stringValue(firstValue(preOrder, "pre_order_id", "id")) : undefined)
    ?? context.reservation?.id
  const harvestId = stringValue(firstValue(review, "harvest_id"))
    ?? (harvest ? stringValue(firstValue(harvest, "harvest_id", "id")) : undefined)
    ?? (preOrder ? stringValue(firstValue(preOrder, "harvest_id")) : undefined)
    ?? (preOrderHarvest ? stringValue(firstValue(preOrderHarvest, "harvest_id", "id")) : undefined)
    ?? context.reservation?.harvestId
    ?? context.harvestId
    ?? ""
  const farmerId = stringValue(firstValue(review, "farmer_id"))
    ?? (harvest ? stringValue(firstValue(harvest, "farmer_id")) : undefined)
    ?? (preOrderHarvest ? stringValue(firstValue(preOrderHarvest, "farmer_id")) : undefined)
    ?? context.reservation?.farmerId
    ?? context.farmerId
    ?? ""
  const consumerId = stringValue(firstValue(review, "consumer_id", "user_id"))
    ?? (consumer ? stringValue(firstValue(consumer, "user_id", "id")) : undefined)
    ?? context.reservation?.consumerId
    ?? ""

  return {
    id,
    reservationId: reservationId ?? "",
    harvestId,
    farmerId,
    consumerId,
    rating,
    body,
    authorName: stringValue(firstValue(review, "consumer_name", "user_name", "author_name", "reviewer_name"))
      ?? (consumer ? stringValue(firstValue(consumer, "user_name", "name", "fullName")) : undefined)
      ?? context.authorName
      ?? "Consumer",
    createdAt: stringValue(firstValue(review, "created_at", "review_date", "createdAt")),
  }
}

function listResponse(payload: unknown): { items: unknown[]; averageRating?: number } {
  if (Array.isArray(payload)) return { items: payload }
  const root = record(payload)
  if (!root) throw new Error("The backend returned an invalid review list.")
  const data = record(root.data)
  const items = [root.reviews, root.items, root.data].find(Array.isArray)
    ?? (data ? [data.reviews, data.items].find(Array.isArray) : undefined)
  if (!items) throw new Error("The backend review response is missing its review list.")
  const averageRating = numericValue(firstValue(root, "average_rating", "averageRating", "average"))
    ?? (data ? numericValue(firstValue(data, "average_rating", "averageRating", "average")) : undefined)
  return { items, averageRating }
}

function mapList(payload: unknown, context: ReviewContext): ReviewList {
  const response = listResponse(payload)
  return {
    reviews: response.items.map((item) => mapReview(item, context)),
    averageRating: response.averageRating,
  }
}

export const reviewService = {
  async byFarmer(farmerId: string): Promise<ReviewList> {
    const response = await apiRequest<unknown>(`/reviews/farmer/${numericId(farmerId, "farmer")}`, { authenticated: false })
    return mapList(response, { farmerId })
  },

  async byHarvest(harvestId: string, farmerId: string): Promise<ReviewList> {
    const response = await apiRequest<unknown>(`/reviews/harvest/${numericId(harvestId, "harvest")}`, { authenticated: false })
    return mapList(response, { harvestId, farmerId })
  },

  async create(reservation: Reservation, input: ReviewInput, authorName: string): Promise<Review> {
    const response = await apiRequest<unknown>("/reviews", {
      method: "POST",
      body: {
        pre_order_id: numericId(reservation.id, "pre-order"),
        rating: input.rating,
        ...(input.comment.trim() ? { comment: input.comment.trim() } : {}),
      },
    })
    return mapReview(response, { reservation, authorName })
  },
}
