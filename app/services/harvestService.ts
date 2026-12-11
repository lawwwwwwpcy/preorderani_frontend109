import type { Harvest, HarvestInput, HarvestStatus } from "~/types/harvest"
import { apiRequest } from "./apiClient"
import type { ApiLookups } from "./apiMappers"
import { BACKEND_HARVEST_STATUS_IDS } from "./apiTypes"
import { mapApiHarvest } from "./apiMappers"

function records(value: unknown): unknown[] {
  if (!Array.isArray(value)) throw new Error("The backend returned an invalid harvest list.")
  return value
}

function numericId(id: string, label: string): number {
  const parsed = Number(id)
  if (!Number.isSafeInteger(parsed) || parsed <= 0) throw new Error(`The ${label} ID is invalid.`)
  return parsed
}

function requestBody(input: HarvestInput, status: HarvestStatus | undefined, lookups: ApiLookups) {
  const crop = lookups.crops.find((item) => item.crop_name.toLowerCase() === input.name.trim().toLowerCase())
  const unit = lookups.units.find((item) => item.unit_code.toLowerCase() === input.unit.trim().toLowerCase())
  if (!unit) throw new Error("Choose a measurement unit supported by the backend.")
  const body: Record<string, string | number> = {
    unit_id: unit.unit_id,
    harvest_quantity: input.totalQuantity,
    harvest_price_per_unit: input.pricePerUnit,
    harvest_date: input.expectedDate,
    harvest_location: input.location.trim(),
    harvest_description: input.description.trim(),
  }
  if (crop) body.crop_id = crop.crop_id
  else if (input.name.trim()) body.custom_crop_name = input.name.trim()
  else throw new Error("Enter or choose a crop.")
  if (input.image.trim()) body.harvest_image_url = input.image
  if (status) {
    const lookup = lookups.harvestStatuses.find((item) => item.harvest_status_name.toUpperCase() === status)
    if (lookup) body.harvest_status_id = lookup.harvest_status_id
    else if (status !== "UPCOMING") throw new Error(`The backend does not support the ${status.toLowerCase()} harvest status.`)
  }
  return body
}

export const harvestService = {
  async getAll(lookups: ApiLookups): Promise<Harvest[]> {
    const response = await apiRequest<unknown>("/harvests", { authenticated: false })
    return records(response).map((item) => mapApiHarvest(item, lookups))
  },

  async create(input: HarvestInput, status: HarvestStatus, lookups: ApiLookups): Promise<Harvest> {
    const response = await apiRequest<unknown>("/harvests", {
      method: "POST",
      body: requestBody(input, status, lookups),
    })
    return mapApiHarvest(response, lookups)
  },

  async update(id: string, input: HarvestInput, status: HarvestStatus | undefined, lookups: ApiLookups): Promise<Harvest> {
    const response = await apiRequest<unknown>(`/harvests/${numericId(id, "harvest")}`, {
      method: "PATCH",
      body: requestBody(input, status, lookups),
    })
    return mapApiHarvest(response, lookups)
  },

  async setStatus(id: string, status: HarvestStatus, lookups: ApiLookups): Promise<Harvest> {
    const statusLookup = lookups.harvestStatuses.find((item) => item.harvest_status_name.toUpperCase() === status)
    const statusId = statusLookup?.harvest_status_id
      ?? (lookups.harvestStatuses.length === 0 ? BACKEND_HARVEST_STATUS_IDS[status] : undefined)
    if (statusId === undefined) throw new Error(`The backend does not support the ${status.toLowerCase()} harvest status.`)
    const response = await apiRequest<unknown>(`/harvests/${numericId(id, "harvest")}`, {
      method: "PATCH",
      body: { harvest_status_id: statusId },
    })
    return mapApiHarvest(response, lookups)
  },

  async remove(id: string): Promise<void> {
    await apiRequest<unknown>(`/harvests/${numericId(id, "harvest")}`, { method: "DELETE" })
  },
}
