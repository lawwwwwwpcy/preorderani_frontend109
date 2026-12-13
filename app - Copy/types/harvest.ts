import type { PublicUser } from "./user"

/** "OUT OF STOCK" is derived (UPCOMING with 0 available). */
export type HarvestStatus = "UPCOMING" | "READY" | "COMPLETED" | "CANCELLED"
export type HarvestDisplayStatus = HarvestStatus | "OUT OF STOCK"

export interface Harvest {
  id: string
  farmerId: string
  name: string
  unit: string
  totalQuantity: number
  /** Maintained by reservation.store only; reconciled from reservations on load. */
  reservedQuantity: number
  pricePerUnit: number
  description: string
  image: string
  /** ISO date yyyy-mm-dd */
  expectedDate: string
  location: string
  status: HarvestStatus
  announcement?: string
  createdAt?: string
  updatedAt?: string
  backendCropId?: number
  backendUnitId?: number
  farmer?: PublicUser
}

export interface HarvestInput {
  name: string
  unit: string
  totalQuantity: number
  pricePerUnit: number
  description: string
  image: string
  expectedDate: string
  location: string
}

export type HarvestSort = "date" | "price-asc" | "price-desc" | "availability"

export interface HarvestQuery {
  text?: string
  location?: string
  /** ISO date; harvests on/after */
  dateFrom?: string
  /** ISO date; harvests on/before */
  dateTo?: string
  minPrice?: number
  maxPrice?: number
  sort?: HarvestSort
}

/** Marketplace filter bar state (UI-level; converted to a HarvestQuery). */
export interface MarketFilters {
  text: string
  location: string
  date: "any" | "7" | "30"
  price: "any" | "under50" | "50to100"
  sort: HarvestSort
}
