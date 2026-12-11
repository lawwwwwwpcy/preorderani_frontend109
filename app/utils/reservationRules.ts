import type { ReservationStatus } from "~/types/reservation"

/** Single source of truth for allowed reservation status transitions. */
export const RESERVATION_TRANSITIONS: Record<ReservationStatus, ReservationStatus[]> = {
  PENDING: ["CONFIRMED", "CANCELLED"],
  CONFIRMED: ["READY", "CANCELLED"],
  READY: ["COMPLETED"], // once READY, normal cancellation is no longer allowed
  COMPLETED: [],
  CANCELLED: [],
}

export const ACTIVE_RESERVATION_STATUSES: ReservationStatus[] = ["PENDING", "CONFIRMED", "READY"]

export const canTransition = (from: ReservationStatus, to: ReservationStatus) =>
  RESERVATION_TRANSITIONS[from].includes(to)

/** Statuses that hold inventory. */
export const HOLDS_INVENTORY: ReservationStatus[] = ["PENDING", "CONFIRMED", "READY", "COMPLETED"]
