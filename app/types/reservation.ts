export type ReservationStatus = "PENDING" | "CONFIRMED" | "READY" | "COMPLETED" | "CANCELLED"

export interface ReservationHistoryEntry {
  status: ReservationStatus
  at: string
  note: string
}

export interface Reservation {
  id: string
  harvestId: string
  consumerId: string
  consumerName?: string
  consumerLocation?: string
  consumerContactNumber?: string
  farmerId: string
  /** Snapshots so history stays readable if a listing is edited later. */
  cropName: string
  unit: string
  pricePerUnit: number
  quantity: number
  total: number
  status: ReservationStatus
  createdAt: string
  updatedAt: string
  history: ReservationHistoryEntry[]
}
