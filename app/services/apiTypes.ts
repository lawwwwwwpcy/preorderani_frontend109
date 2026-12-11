export const BACKEND_ROLE_IDS = { farmer: 1, consumer: 2 } as const

// These IDs follow the insertion order in the backend seed; status lookup routes are not deployed.
export const BACKEND_HARVEST_STATUS_IDS = {
  UPCOMING: 1,
  READY: 2,
  COMPLETED: 3,
  CANCELLED: 4,
} as const

export const BACKEND_PRE_ORDER_STATUS_IDS = {
  PENDING: 1,
  CONFIRMED: 2,
  CANCELLED: 3,
  COMPLETED: 4,
} as const

export interface CropLookup {
  crop_id: number
  crop_name: string
  default_unit_id: number
}

export interface UnitLookup {
  unit_id: number
  unit_code: string
  unit_label: string
}

export interface RoleLookup {
  role_id: number
  role_name: string
}

export interface HarvestStatusLookup {
  harvest_status_id: number
  harvest_status_name: string
}

export interface PreOrderStatusLookup {
  pre_order_status_id: number
  pre_order_status_name: string
}

export interface PaymentMethodLookup {
  payment_method_id: number
  payment_method_name: string
}

export interface PaymentStatusLookup {
  payment_status_id: number
  payment_status_name: string
}
