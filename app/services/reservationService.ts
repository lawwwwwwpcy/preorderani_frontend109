import type { Harvest } from "~/types/harvest"
import type { Reservation } from "~/types/reservation"
import type { ApiLookups } from "./apiMappers"
import { mapApiPreOrder } from "./apiMappers"
import { apiRequest } from "./apiClient"
import { userService } from "./userService"
import { BACKEND_PRE_ORDER_STATUS_IDS } from "./apiTypes"

function records(value: unknown): unknown[] {
  if (!Array.isArray(value)) throw new Error("The backend returned an invalid pre-order list.")
  return value
}

function numericId(id: string, label: string): number {
  const parsed = Number(id)
  if (!Number.isSafeInteger(parsed) || parsed <= 0) throw new Error(`The ${label} ID is invalid.`)
  return parsed
}

function statusId(status: string, lookups: ApiLookups): number {
  const item = lookups.preOrderStatuses.find((entry) => entry.pre_order_status_name.toUpperCase() === status)
  if (!item && lookups.preOrderStatuses.length === 0) {
    const seededStatus = Object.entries(BACKEND_PRE_ORDER_STATUS_IDS).find(([name]) => name === status)
    if (seededStatus) return seededStatus[1]
  }
  if (!item) {
    if (status === "CANCELLED") {
      throw new Error("The backend's CANCELLED pre-order status ID is unavailable. The reservation was not changed.")
    }
    throw new Error(`The backend's ${status.toLowerCase()} pre-order status ID is unavailable. The reservation was not changed.`)
  }
  return item.pre_order_status_id
}

export const reservationService = {
  async getAll(harvests: Harvest[], lookups: ApiLookups, currentUserId: string): Promise<Reservation[]> {
    const response = await apiRequest<unknown>("/pre-orders")
    const reservations = records(response).map((item) => mapApiPreOrder(item, harvests, lookups, currentUserId))
    const missingConsumerIds = [...new Set(reservations
      .filter((reservation) => !reservation.consumerName && reservation.consumerId !== currentUserId)
      .map((reservation) => reservation.consumerId))]
    const profiles = await Promise.all(missingConsumerIds.map(async (id) => [
      id,
      await userService.getPublicProfile(id),
    ] as const))
    const profilesById = new Map(profiles)

    return reservations.map((reservation) => {
      const profile = profilesById.get(reservation.consumerId)
      return profile ? {
        ...reservation,
        consumerName: reservation.consumerName ?? profile.fullName,
        consumerLocation: reservation.consumerLocation ?? profile.location,
        consumerContactNumber: reservation.consumerContactNumber ?? profile.contactNumber,
      } : reservation
    })
  },

  async create(harvestId: string, quantity: number, harvests: Harvest[], lookups: ApiLookups, currentUserId: string): Promise<Reservation> {
    const pendingStatusId = lookups.preOrderStatuses.length > 0
      ? statusId("PENDING", lookups)
      : undefined
    const response = await apiRequest<unknown>("/pre-orders", {
      method: "POST",
      body: {
        harvest_id: numericId(harvestId, "harvest"),
        pre_order_quantity: quantity,
        ...(pendingStatusId === undefined ? {} : { pre_order_status_id: pendingStatusId }),
      },
    })
    return mapApiPreOrder(response, harvests, lookups, currentUserId, "PENDING")
  },

  async setStatus(id: string, status: string, harvests: Harvest[], lookups: ApiLookups, currentUserId: string): Promise<Reservation> {
    const response = await apiRequest<unknown>(`/pre-orders/${numericId(id, "pre-order")}`, {
      method: "PATCH",
      body: { pre_order_status_id: statusId(status, lookups) },
    })
    return mapApiPreOrder(response, harvests, lookups, currentUserId)
  },

  async remove(id: string): Promise<void> {
    await apiRequest<unknown>(`/pre-orders/${numericId(id, "pre-order")}`, { method: "DELETE" })
  },
}
