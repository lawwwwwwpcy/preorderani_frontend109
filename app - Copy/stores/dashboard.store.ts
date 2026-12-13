import { defineStore } from "pinia"
import { HOLDS_INVENTORY } from "~/utils/reservationRules"
import { useHarvestStore } from "./harvest.store"
import { useReservationStore } from "./reservation.store"
import { useUserStore } from "./user.store"
import type { ReservationStatus } from "~/types/reservation"

export interface ActivityItem { id: string; text: string; at: string }

/** Structured activity row for the dashboard "Recent activity" list. */
export interface ActivityFeedItem { id: string; icon: string; title: string; text: string; at: string; reservationId: string }

const ACTIVITY_ICON: Record<ReservationStatus, string> = {
  PENDING: "bag", CONFIRMED: "check", READY: "leaf", COMPLETED: "check", CANCELLED: "close",
}

/** Read-only derived statistics. Nothing here is hardcoded; every figure is computed from the other stores. */
export const useDashboardStore = defineStore("dashboard", {
  getters: {
    consumerStats: () => (consumerId: string) => {
      const harvests = useHarvestStore()
      const mine = useReservationStore().forConsumer(consumerId)
      const active = mine.filter((r) => ["PENDING", "CONFIRMED", "READY"].includes(r.status))
      const next = active
        .map((r) => ({ r, h: harvests.byId(r.harvestId) }))
        .filter((x) => x.h)
        .sort((a, b) => a.h!.expectedDate.localeCompare(b.h!.expectedDate))[0]
      // Units differ between crops (kg, bundle...), so reserved produce is totalled per unit, never mixed.
      const reservedByUnit: Record<string, number> = {}
      for (const r of active) reservedByUnit[r.unit] = (reservedByUnit[r.unit] ?? 0) + r.quantity
      return {
        reservedByUnit,
        farmCount: new Set(active.map((r) => r.farmerId)).size,
        readyReservations: mine.filter((r) => r.status === "READY"),
        activeReservations: active.length,
        nextHarvest: next ? { name: next.r.cropName, date: next.h!.expectedDate, reservationId: next.r.id } : null,
        produceReserved: active.reduce((sum, r) => sum + r.quantity, 0),
        readyForPickup: mine.filter((r) => r.status === "READY").length,
        upcoming: harvests.marketplace.filter((h) => h.status === "UPCOMING").sort((a, b) => a.expectedDate.localeCompare(b.expectedDate)).slice(0, 3),
      }
    },
    farmerStats: () => (farmerId: string) => {
      const harvests = useHarvestStore()
      const mine = harvests.byFarmer(farmerId)
      const res = useReservationStore().forFarmer(farmerId)
      const live = mine.filter((h) => ["UPCOMING", "READY"].includes(h.status))
      // Reserved produce is totalled per unit (kg, bundle...), never mixed.
      const reservedByUnit: Record<string, number> = {}
      for (const r of res.filter((x) => HOLDS_INVENTORY.includes(x.status) && x.status !== "COMPLETED")) {
        reservedByUnit[r.unit] = (reservedByUnit[r.unit] ?? 0) + r.quantity
      }
      return {
        reservedByUnit,
        postedHarvests: mine.filter((h) => h.status !== "CANCELLED").length,
        reservedProduce: res.filter((r) => HOLDS_INVENTORY.includes(r.status) && r.status !== "COMPLETED").reduce((s, r) => s + r.quantity, 0),
        pendingRequests: res.filter((r) => r.status === "PENDING").length,
        readyForPickup: res.filter((r) => r.status === "READY").length,
        needsAttention: res.filter((r) => r.status === "PENDING"),
        upcomingHarvests: live.filter((h) => h.status === "UPCOMING").sort((a, b) => a.expectedDate.localeCompare(b.expectedDate)),
        readiness: live,
      }
    },
    /** Recent activity from reservation history (newest first). */
    recentActivity: () => (userId: string, role: "consumer" | "farmer", limit = 5): ActivityItem[] => {
      const res = useReservationStore()
      const list = role === "consumer" ? res.forConsumer(userId) : res.forFarmer(userId)
      return list
        .flatMap((r) => r.history.map((e, i) => ({ id: `${r.id}-${i}`, at: e.at, text: `${r.cropName}: ${e.note}` })))
        .sort((a, b) => b.at.localeCompare(a.at))
        .slice(0, limit)
    },
    /** Same history, shaped for the dashboard activity list (icon, title, description, time). */
    activityFeed: () => (userId: string, role: "consumer" | "farmer", limit = 3): ActivityFeedItem[] => {
      const res = useReservationStore()
      const users = useUserStore()
      const harvests = useHarvestStore()
      const list = role === "consumer" ? res.forConsumer(userId) : res.forFarmer(userId)
      const first = (id: string, fallback: string) => users.byId(id)?.fullName.split(" ")[0] ?? fallback
      const items: ActivityFeedItem[] = []
      for (const r of list) {
        const amount = `${r.quantity} ${r.unit} of ${r.cropName}`
        const events = r.history.length ? r.history : [{
          status: r.status,
          at: r.status === "PENDING"
            ? r.createdAt
            : r.status === "READY"
              ? harvests.byId(r.harvestId)?.updatedAt ?? r.updatedAt
              : r.updatedAt,
          note: "",
        }]
        events.forEach((e, i) => {
          const who = role === "consumer" ? first(r.farmerId, "The farmer") : users.byId(r.consumerId)?.fullName ?? "A consumer"
          const copy: Record<ReservationStatus, [string, string]> = role === "consumer"
            ? {
                PENDING: ["Reservation submitted", `${amount} \u00b7 Pending confirmation`],
                CONFIRMED: ["Reservation confirmed", `${who} confirmed your ${amount} reservation.`],
                READY: ["Harvest is ready", `Your ${amount} is ready for pickup.`],
                COMPLETED: ["Pickup completed", `You picked up ${amount}.`],
                CANCELLED: ["Reservation cancelled", e.note ? `${amount} \u00b7 ${e.note}` : `${amount} \u00b7 Cancelled`],
              }
            : {
                PENDING: ["New reservation request", `${who} reserved ${amount}.`],
                CONFIRMED: ["Reservation confirmed", `You confirmed ${who}\u2019s ${amount} reservation.`],
                READY: ["Harvest marked ready", `${who}\u2019s ${amount} is ready for pickup.`],
                COMPLETED: ["Pickup completed", `${who} picked up ${amount}.`],
                CANCELLED: ["Reservation cancelled", e.note ? `${who}\u2019s ${amount} \u00b7 ${e.note}` : `${who}\u2019s ${amount} \u00b7 Cancelled`],
              }
          const [title, text] = copy[e.status]
          items.push({ id: `${r.id}-${i}`, icon: ACTIVITY_ICON[e.status], title, text, at: e.at, reservationId: r.id })
        })
      }
      return items.sort((a, b) => b.at.localeCompare(a.at)).slice(0, limit)
    },
  },
})
