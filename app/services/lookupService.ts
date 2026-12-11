import type {
  CropLookup,
  HarvestStatusLookup,
  PaymentMethodLookup,
  PaymentStatusLookup,
  PreOrderStatusLookup,
  RoleLookup,
  UnitLookup,
} from "./apiTypes"
import { ApiError, apiRequest, isRecord } from "./apiClient"

function lookupRows(value: unknown, key: string, depth = 0): unknown[] | undefined {
  if (Array.isArray(value)) return value
  if (!isRecord(value) || depth >= 3) return undefined

  for (const candidateKey of [key, `${key}s`, "data", "items", "results", "records"]) {
    const candidate = value[candidateKey]
    if (Array.isArray(candidate)) return candidate
    const nested = lookupRows(candidate, key, depth + 1)
    if (nested) return nested
  }
  return undefined
}

function rows<T>(value: unknown, key: string): T[] {
  const result = lookupRows(value, key)
  if (!result || !result.every(isRecord)) {
    throw new Error(`The backend returned an invalid ${key} lookup response.`)
  }
  return result as T[]
}

function unitLookup(record: Record<string, unknown>): UnitLookup {
  const unitId = Number(record.unit_id ?? record.unitId ?? record.id)
  const unitCode = [record.unit_code, record.unitCode, record.unit_symbol, record.unitSymbol, record.code, record.symbol, record.unit_name, record.unitName, record.name]
    .find((item): item is string => typeof item === "string" && item.trim() !== "")?.trim()
  const unitLabel = [record.unit_label, record.unitLabel, record.unit_name, record.unitName, record.label, record.name, record.unit_description]
    .find((item): item is string => typeof item === "string" && item.trim() !== "")?.trim() ?? unitCode

  if (!Number.isSafeInteger(unitId) || unitId <= 0 || !unitCode || !unitLabel) {
    throw new Error("The backend returned a unit without a valid ID, code, or label.")
  }
  return { unit_id: unitId, unit_code: unitCode, unit_label: unitLabel }
}

interface LookupResult<T> {
  items: T[]
  error?: string
  statusCode?: number
}

const SEEDED_UNITS: UnitLookup[] = [
  { unit_id: 1, unit_code: "kg", unit_label: "Kilogram" },
  { unit_id: 2, unit_code: "pc", unit_label: "Piece" },
  { unit_id: 3, unit_code: "sack", unit_label: "Sack" },
]

async function loadRows<T>(path: string, key: string): Promise<LookupResult<T>> {
  try {
    const response = await apiRequest<unknown>(path, { authenticated: false })
    return { items: rows<T>(response, key) }
  } catch (error) {
    const detail = error instanceof Error ? error.message : "The lookup request failed."
    return {
      items: [],
      error: `GET ${path}: ${detail}`,
      statusCode: error instanceof ApiError ? error.statusCode : undefined,
    }
  }
}

async function loadHarvestUnits(): Promise<LookupResult<UnitLookup>> {
  const units = new Map<string, UnitLookup>(SEEDED_UNITS.map((unit) => [unit.unit_code, unit]))
  try {
    const response = await apiRequest<unknown>("/harvests", { authenticated: false })
    const harvests = rows<Record<string, unknown>>(response, "harvest")
    for (const harvest of harvests) {
      const record = isRecord(harvest.unit) ? harvest.unit : harvest
      if (record.unit_id !== undefined || record.unitId !== undefined || record.id !== undefined) {
        const unit = unitLookup(record)
        units.set(unit.unit_code.toLowerCase(), unit)
      }
    }
    return { items: [...units.values()].sort((a, b) => a.unit_id - b.unit_id) }
  } catch (error) {
    const detail = error instanceof Error ? error.message : "The lookup request failed."
    return {
      items: [...units.values()].sort((a, b) => a.unit_id - b.unit_id),
      error: `GET /harvests (unit options): ${detail}`,
      statusCode: error instanceof ApiError ? error.statusCode : undefined,
    }
  }
}

export const lookupService = {
  async getCrops(): Promise<CropLookup[]> {
    const response = await apiRequest<unknown>("/lookups/crops", { authenticated: false })
    return rows<CropLookup>(response, "crop")
  },

  async getAll() {
    const [crops, units] = await Promise.all([
      loadRows<CropLookup>("/lookups/crops", "crop"),
      loadHarvestUnits(),
    ])
    return {
      crops: crops.items,
      units: units.items,
      roles: [] as RoleLookup[],
      harvestStatuses: [] as HarvestStatusLookup[],
      preOrderStatuses: [] as PreOrderStatusLookup[],
      paymentMethods: [] as PaymentMethodLookup[],
      paymentStatuses: [] as PaymentStatusLookup[],
      errors: [crops, units]
        .flatMap((result) => result.error && result.statusCode !== 404 ? [result.error] : []),
    }
  },
}
