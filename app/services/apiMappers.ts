import type { Harvest, HarvestStatus } from "~/types/harvest"
import type { Payment, PaymentMethodKind, PaymentStatus } from "~/types/payment"
import type { Reservation, ReservationStatus } from "~/types/reservation"
import type { PublicUser, Role, User } from "~/types/user"
import type {
  CropLookup,
  HarvestStatusLookup,
  PaymentMethodLookup,
  PaymentStatusLookup,
  PreOrderStatusLookup,
  RoleLookup,
  UnitLookup,
} from "./apiTypes"
import { BACKEND_HARVEST_STATUS_IDS, BACKEND_PRE_ORDER_STATUS_IDS, BACKEND_ROLE_IDS } from "./apiTypes"
import { isRecord } from "./apiClient"
import { PHOTOS } from "~/utils/photos"
import { formatAccountId } from "~/utils/accountId"

export interface ApiLookups {
  crops: CropLookup[]
  units: UnitLookup[]
  roles: RoleLookup[]
  harvestStatuses: HarvestStatusLookup[]
  preOrderStatuses: PreOrderStatusLookup[]
  paymentMethods: PaymentMethodLookup[]
  paymentStatuses: PaymentStatusLookup[]
}

function value(record: Record<string, unknown>, ...keys: string[]): unknown {
  for (const key of keys) {
    if (record[key] !== undefined && record[key] !== null) return record[key]
  }
  return undefined
}

function normalizedValue(record: Record<string, unknown>, ...keys: string[]): unknown {
  const wanted = new Set(keys.map((key) => key.toLowerCase().replace(/[^a-z0-9]/g, "")))
  const match = Object.entries(record).find(([key, item]) =>
    item !== undefined && item !== null && wanted.has(key.toLowerCase().replace(/[^a-z0-9]/g, "")),
  )
  return match?.[1]
}

function object(value: unknown): Record<string, unknown> | undefined {
  return isRecord(value) ? value : undefined
}

function text(value: unknown): string | undefined {
  return typeof value === "string" && value.trim() ? value.trim() : undefined
}

function number(value: unknown): number | undefined {
  if (typeof value === "number" && Number.isFinite(value)) return value
  if (typeof value === "string" && value.trim() && Number.isFinite(Number(value))) return Number(value)
  return undefined
}

function requiredText(record: Record<string, unknown>, label: string, ...keys: string[]): string {
  const result = text(value(record, ...keys))
  if (!result) throw new Error(`The backend response is missing ${label}.`)
  return result
}

function requiredNumber(record: Record<string, unknown>, label: string, ...keys: string[]): number {
  const result = number(value(record, ...keys))
  if (result === undefined) throw new Error(`The backend response is missing ${label}.`)
  return result
}

function requiredId(record: Record<string, unknown>, label: string, ...keys: string[]): string {
  const raw = value(record, ...keys)
  const result = text(raw) ?? (number(raw) !== undefined ? String(number(raw)) : undefined)
  if (!result) throw new Error(`The backend response is missing ${label}.`)
  return result
}

function findPreOrderId(record: Record<string, unknown>, depth = 0, allowGenericId = true): string | undefined {
  const explicitId = normalizedValue(
    record,
    "pre_order_id",
    "preorder_id",
    "reservation_id",
    "order_id",
    "id_pre_order",
    "pre_order_no",
    "reservation_no",
  )
  const parsedExplicitId = text(explicitId) ?? (number(explicitId) !== undefined ? String(number(explicitId)) : undefined)
  if (parsedExplicitId) return parsedExplicitId

  if (depth < 3) {
    const nestedPreOrder = object(normalizedValue(record, "pre_order", "preorder", "reservation", "order"))
    if (nestedPreOrder) {
      const nestedId = findPreOrderId(nestedPreOrder, depth + 1)
      if (nestedId) return nestedId
    }

    const nestedEnvelope = object(normalizedValue(record, "data", "result"))
    if (nestedEnvelope) {
      const nestedId = findPreOrderId(nestedEnvelope, depth + 1, allowGenericId)
      if (nestedId) return nestedId
    }
  }

  if (!allowGenericId) return undefined
  const id = value(record, "id")
  return text(id) ?? (number(id) !== undefined ? String(number(id)) : undefined)
}

function optionalId(record: Record<string, unknown>, ...keys: string[]): string | undefined {
  const raw = value(record, ...keys)
  return text(raw) ?? (number(raw) !== undefined ? String(number(raw)) : undefined)
}

function roleName(roleId: number, roles: RoleLookup[]): Role {
  const name = roles.find((item) => item.role_id === roleId)?.role_name.toLowerCase()
  if (name === "farmer" || name === "consumer") return name
  if (roles.length === 0) {
    if (roleId === BACKEND_ROLE_IDS.farmer) return "farmer"
    if (roleId === BACKEND_ROLE_IDS.consumer) return "consumer"
  }
  throw new Error(`The backend returned an unsupported role ID (${roleId}).`)
}

function readableAccountId(role: Role, id: string, raw: unknown): string {
  const supplied = text(raw) ?? (number(raw) !== undefined ? String(number(raw)) : undefined)
  return formatAccountId(supplied ?? id, role)
}

export function mapApiUser(payload: unknown, roles: RoleLookup[]): User {
  const root = object(payload)
  const data = root ? object(root.data) : undefined
  const result = root ? object(root.result) : undefined
  const nestedUser = root ? object(root.user) : undefined
  const dataUser = data ? object(data.user) : undefined
  const resultUser = result ? object(result.user) : undefined
  const record = nestedUser ?? dataUser ?? resultUser ?? data ?? result ?? root
  if (!record) throw new Error("The backend returned an invalid user response.")

  const roleValue = value(record, "role", "role_name")
  const roleId = number(value(record, "role_id"))
  const roleText = text(roleValue)?.toLowerCase()
  const role = roleText === "farmer" || roleText === "consumer"
    ? roleText as Role
    : roleId !== undefined ? roleName(roleId, roles) : undefined
  if (!role) throw new Error("The backend user response is missing a supported role.")

  const id = requiredId(record, "user ID", "user_id", "id")
  const fullName = requiredText(record, "user name", "user_name", "name", "fullName")
  const email = requiredText(record, "user email", "user_email", "email")
  return {
    id,
    accountId: readableAccountId(role, id, value(record, "account_id", "accountId")),
    fullName,
    email,
    role,
    status: "active",
    createdAt: text(value(record, "created_at", "createdAt")),
    contactNumber: text(value(record, "user_phone", "phone", "contact_number", "contactNumber")),
    location: text(value(record, "user_location", "location")),
    profileImage: text(value(record, "profile_picture", "profile_image", "profileImage", "user_photo", "photo_url", "avatar")),
    farmName: text(value(record, "farm_name", "farmName")),
    farmingExperience: text(value(record, "farming_experience", "farmingExperience")),
    bio: text(value(record, "about_farm", "bio")),
  }
}

function harvestStatus(record: Record<string, unknown>, lookups: ApiLookups): HarvestStatus {
  const nestedStatus = object(value(record, "harvest_status"))
  const direct = (text(value(record, "harvest_status_name", "status_name", "status"))
    ?? (nestedStatus ? text(value(nestedStatus, "harvest_status_name", "status_name", "name")) : undefined))?.toUpperCase()
  const statusId = number(value(record, "harvest_status_id", "status_id"))
    ?? (nestedStatus ? number(value(nestedStatus, "harvest_status_id", "id")) : undefined)
  const fallbackName = lookups.harvestStatuses.length === 0
    ? Object.entries(BACKEND_HARVEST_STATUS_IDS).find(([, id]) => id === statusId)?.[0]
    : undefined
  const name = direct ?? (statusId === undefined
    ? undefined
    : lookups.harvestStatuses.find((item) => item.harvest_status_id === statusId)?.harvest_status_name.toUpperCase())
    ?? fallbackName
  if (name === "UPCOMING" || name === "READY" || name === "COMPLETED" || name === "CANCELLED") return name
  throw new Error("The backend harvest response is missing a supported status.")
}

function photoForCrop(name: string): string {
  const crop = name.toLowerCase()
  if (crop.includes("tomato")) return PHOTOS.tomatoes
  if (crop.includes("eggplant")) return PHOTOS.eggplant
  if (crop.includes("banana")) return PHOTOS.bananas
  if (crop.includes("corn")) return PHOTOS.squash
  return PHOTOS.hero
}

export function mapApiHarvest(payload: unknown, lookups: ApiLookups): Harvest {
  const record = object(payload)
  if (!record) throw new Error("The backend returned an invalid harvest response.")
  const crop = object(value(record, "crop"))
  const unit = object(value(record, "unit"))
  const farmer = object(value(record, "farmer", "user"))
  const cropId = number(value(record, "crop_id")) ?? number(crop ? value(crop, "crop_id", "id") : undefined)
  const unitId = number(value(record, "unit_id")) ?? number(unit ? value(unit, "unit_id", "id") : undefined)
  const cropName = text(value(record, "crop_name", "custom_crop_name", "name")) ?? text(crop ? value(crop, "crop_name", "name") : undefined)
    ?? (cropId === undefined ? undefined : lookups.crops.find((item) => item.crop_id === cropId)?.crop_name)
  const unitName = text(value(record, "unit_code", "unit_name")) ?? text(unit ? value(unit, "unit_code", "unit_label", "name") : undefined)
    ?? (unitId === undefined ? undefined : lookups.units.find((item) => item.unit_id === unitId)?.unit_code)
  const farmerId = number(value(record, "farmer_id", "user_id")) ?? number(farmer ? value(farmer, "user_id", "farmer_id", "id") : undefined)
  if (!cropName) throw new Error("The backend harvest response is missing its crop name.")
  if (!unitName) throw new Error("The backend harvest response is missing its unit.")
  if (farmerId === undefined) throw new Error("The backend harvest response is missing its farmer ID.")

  const farmerName = text(value(record, "farmer_name")) ?? text(farmer ? value(farmer, "user_name", "name") : undefined)
  const mappedFarmer = farmerName
    ? {
        id: String(farmerId),
        accountId: readableAccountId(
          "farmer",
          String(farmerId),
          farmer ? value(farmer, "account_id", "accountId") : value(record, "farmer_account_id"),
        ),
        fullName: farmerName,
        email: text(value(record, "farmer_email")) ?? text(farmer ? value(farmer, "user_email", "email") : undefined) ?? "",
        role: "farmer" as const,
        status: "active" as const,
        createdAt: text(farmer ? value(farmer, "created_at", "createdAt") : undefined),
        contactNumber: text(value(record, "farmer_phone")) ?? text(farmer ? value(farmer, "user_phone", "phone") : undefined),
        location: text(value(record, "farmer_location")) ?? text(farmer ? value(farmer, "user_location", "location") : undefined),
        profileImage: text(value(record, "farmer_profile_image", "farmer_photo", "farmer_avatar"))
          ?? text(farmer ? value(farmer, "profile_picture", "profile_image", "profileImage", "user_photo", "photo_url", "avatar") : undefined),
      }
    : undefined

  return {
    id: requiredId(record, "harvest ID", "harvest_id", "id"),
    farmerId: String(farmerId),
    name: cropName,
    unit: unitName,
    totalQuantity: requiredNumber(record, "harvest quantity", "harvest_quantity", "quantity"),
    reservedQuantity: number(value(record, "reserved_quantity", "reservedQuantity")) ?? 0,
    pricePerUnit: requiredNumber(record, "harvest price", "harvest_price_per_unit", "price_per_unit", "pricePerUnit"),
    description: text(value(record, "harvest_description", "description")) ?? "",
    image: text(value(record, "harvest_image_url", "harvest_image", "image_url", "image")) ?? photoForCrop(cropName),
    expectedDate: requiredText(record, "harvest date", "harvest_date", "expected_date", "expectedDate"),
    location: requiredText(record, "harvest location", "harvest_location", "location"),
    status: harvestStatus(record, lookups),
    createdAt: text(value(record, "created_at", "createdAt")),
    updatedAt: text(value(record, "updated_at", "updatedAt")),
    backendCropId: cropId,
    backendUnitId: unitId,
    farmer: mappedFarmer,
  }
}

function preOrderStatus(record: Record<string, unknown>, lookups: ApiLookups, fallback?: ReservationStatus): ReservationStatus {
  const nestedStatus = object(value(record, "pre_order_status"))
  const direct = (text(value(record, "pre_order_status_name", "status_name", "status"))
    ?? (nestedStatus ? text(value(nestedStatus, "pre_order_status_name", "status_name", "name")) : undefined))?.toUpperCase()
  const statusId = number(value(record, "pre_order_status_id", "status_id"))
    ?? (nestedStatus ? number(value(nestedStatus, "pre_order_status_id", "id")) : undefined)
  const fallbackName = lookups.preOrderStatuses.length === 0
    ? Object.entries(BACKEND_PRE_ORDER_STATUS_IDS).find(([, id]) => id === statusId)?.[0]
    : undefined
  const name = direct ?? (statusId === undefined
    ? undefined
    : lookups.preOrderStatuses.find((item) => item.pre_order_status_id === statusId)?.pre_order_status_name.toUpperCase())
    ?? fallbackName
  if (name === "PENDING" || name === "CONFIRMED" || name === "CANCELLED" || name === "COMPLETED") return name
  if (name === undefined && fallback) return fallback
  throw new Error("The backend pre-order response is missing a supported status.")
}

export function mapApiPreOrder(
  payload: unknown,
  harvests: Harvest[],
  lookups: ApiLookups,
  currentUserId: string,
  fallbackStatus?: ReservationStatus,
): Reservation {
  const payloadRecord = object(payload)
  if (!payloadRecord) throw new Error("The backend returned an invalid pre-order response.")
  const dataRecord = object(normalizedValue(payloadRecord, "data", "result"))
  const responseRecord = dataRecord ?? payloadRecord
  const nestedPreOrder = object(normalizedValue(responseRecord, "pre_order", "preorder", "reservation", "order"))
  const record = nestedPreOrder ? { ...responseRecord, ...nestedPreOrder } : responseRecord
  const consumer = object(value(record, "consumer", "user"))
  const harvestId = String(requiredNumber(record, "harvest ID", "harvest_id"))
  const harvest = harvests.find((item) => item.id === harvestId)
  if (!harvest) throw new Error(`The backend pre-order refers to an unavailable harvest (${harvestId}).`)

  let status = preOrderStatus(record, lookups, fallbackStatus)
  if (status === "CONFIRMED" && harvest.status === "READY") status = "READY"
  const quantity = requiredNumber(record, "pre-order quantity", "pre_order_quantity", "quantity")
  const createdAt = requiredText(record, "pre-order date", "created_at", "pre_order_date", "createdAt")
  const consumerId = number(value(record, "consumer_id", "consumer_user_id", "user_id"))
    ?? (consumer ? number(value(consumer, "consumer_id", "user_id", "id")) : undefined)
    ?? currentUserId

  const id = findPreOrderId(record)
  if (!id) throw new Error("The backend response is missing pre-order ID.")

  return {
    id,
    harvestId,
    consumerId: String(consumerId),
    consumerName: text(value(record, "consumer_name", "consumer_full_name", "user_name", "full_name", "name"))
      ?? text(consumer ? value(consumer, "user_name", "consumer_name", "full_name", "name", "fullName") : undefined),
    consumerLocation: text(value(record, "consumer_location")) ?? text(consumer ? value(consumer, "user_location", "location") : undefined),
    consumerContactNumber: text(value(record, "consumer_phone")) ?? text(consumer ? value(consumer, "user_phone", "phone") : undefined),
    farmerId: harvest.farmerId,
    cropName: harvest.name,
    unit: harvest.unit,
    pricePerUnit: harvest.pricePerUnit,
    quantity,
    total: number(value(record, "pre_order_total", "total_amount", "total")) ?? quantity * harvest.pricePerUnit,
    status,
    createdAt,
    updatedAt: text(value(record, "updated_at", "updatedAt")) ?? createdAt,
    history: [],
  }
}

function paymentMethod(record: Record<string, unknown>, lookups: ApiLookups, fallback?: PaymentMethodKind): PaymentMethodKind {
  const nestedMethod = object(value(record, "payment_method", "method"))
  const direct = (text(value(record, "payment_method_name", "method_name", "method", "payment_method"))
    ?? (nestedMethod ? text(value(nestedMethod, "payment_method_name", "method_name", "name", "method")) : undefined))?.trim().toLowerCase()
  const methodId = number(value(record, "payment_method_id", "method_id"))
    ?? (nestedMethod ? number(value(nestedMethod, "payment_method_id", "method_id", "id")) : undefined)
  const name = direct ?? (methodId === undefined
    ? undefined
    : lookups.paymentMethods.find((item) => item.payment_method_id === methodId)?.payment_method_name.toLowerCase())
  const normalizedName = name?.replace(/[^a-z]/g, "")
  if (normalizedName === "gcash") return "gcash"
  if (normalizedName === "cash") return "cash"
  if (name === undefined && fallback) return fallback
  throw new Error(`The backend payment response contains an unsupported method${name ? ` (${name})` : ""}.`)
}

function paymentStatus(record: Record<string, unknown>, lookups: ApiLookups, fallback?: PaymentStatus): PaymentStatus {
  const nestedStatus = object(value(record, "payment_status"))
  const direct = (text(value(record, "payment_status_name", "status_name", "status", "payment_status"))
    ?? (nestedStatus ? text(value(nestedStatus, "payment_status_name", "status_name", "name", "status")) : undefined))?.toUpperCase()
  const statusId = number(value(record, "payment_status_id", "status_id"))
    ?? (nestedStatus ? number(value(nestedStatus, "payment_status_id", "status_id", "id")) : undefined)
  const name = direct ?? (statusId === undefined
    ? undefined
    : lookups.paymentStatuses.find((item) => item.payment_status_id === statusId)?.payment_status_name.toUpperCase())
  if (name === "PENDING" || name === "PAID" || name === "FAILED" || name === "REFUNDED") return name
  if (name === undefined && fallback) return fallback
  throw new Error("The backend payment response is missing a supported status.")
}

export function mapApiPayment(
  payload: unknown,
  reservations: Reservation[],
  lookups: ApiLookups,
  fallbackMethod?: PaymentMethodKind,
  fallbackStatus?: PaymentStatus,
): Payment {
  const payloadRecord = object(payload)
  if (!payloadRecord) throw new Error("The backend returned an invalid payment response.")
  const dataRecord = object(normalizedValue(payloadRecord, "data", "result"))
  const responseRecord = dataRecord ?? payloadRecord
  const nestedPayment = object(normalizedValue(responseRecord, "payment"))
  const record = nestedPayment ? { ...responseRecord, ...nestedPayment } : responseRecord
  const reservationId = findPreOrderId(record, 0, false)
  if (!reservationId) throw new Error("The backend payment response is missing its pre-order ID.")
  const reservation = reservations.find((item) => item.id === reservationId)
  if (!reservation) throw new Error(`The backend payment refers to an unavailable pre-order (${reservationId}).`)
  const invoice = object(value(record, "invoice"))
  const invoiceNumber = (invoice ? optionalId(invoice, "invoice_number", "invoice_id", "id") : undefined)
    ?? optionalId(record, "invoice_number", "invoice_id")
  const invoiceAmount = (invoice ? number(value(invoice, "invoice_amount", "amount", "total_amount", "total")) : undefined)
    ?? number(value(record, "invoice_amount"))
  const total = number(value(record, "payment_amount", "amount", "total_amount", "total"))
    ?? invoiceAmount
    ?? reservation.total
  return {
    id: requiredId(record, "payment ID", "payment_id", "id"),
    reservationId,
    consumerId: reservation.consumerId,
    method: paymentMethod(record, lookups, fallbackMethod),
    status: paymentStatus(record, lookups, fallbackStatus),
    reference: text(value(record, "payment_reference", "reference")),
    total,
    invoiceNumber,
    invoiceAmount,
    paidAt: requiredText(record, "payment date", "created_at", "payment_date", "paid_at", "createdAt"),
  }
}

export function toPublicUser(user: User): PublicUser {
  const { passwordHash: _passwordHash, ...publicUser } = user
  return publicUser
}
