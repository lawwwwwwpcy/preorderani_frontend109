import { defineStore } from "pinia"
import type { Harvest, HarvestDisplayStatus, HarvestInput, HarvestQuery } from "~/types/harvest"
import { harvestService } from "~/services/harvestService"
import { useAuthStore } from "./auth.store"
import { useReservationStore } from "./reservation.store"
import { useUserStore } from "./user.store"
import { useLookupStore } from "./lookup.store"
import { useNotificationStore } from "./notification.store"

const EDITABLE: Harvest["status"][] = ["UPCOMING"]

function validate(input: HarvestInput) {
  if (!input.name.trim()) throw new Error("Crop name is required.")
  if (!input.unit.trim()) throw new Error("Unit is required.")
  if (!Number.isFinite(input.totalQuantity) || input.totalQuantity <= 0) throw new Error("Total quantity must be greater than zero.")
  if (!Number.isFinite(input.pricePerUnit) || input.pricePerUnit <= 0) throw new Error("Price per unit must be greater than zero.")
  if (!input.expectedDate) throw new Error("Expected harvest date is required.")
  if (!input.location.trim()) throw new Error("Harvest location is required.")
}

export const useHarvestStore = defineStore("harvest", {
  state: () => ({
    items: [] as Harvest[],
    loading: false,
    loadError: null as string | null,
  }),
  getters: {
    byId: (state) => (id: string) => state.items.find((harvest) => harvest.id === id),
    available: () => (harvest: Harvest) => Math.max(0, harvest.totalQuantity - harvest.reservedQuantity),
    displayStatus() {
      return (harvest: Harvest): HarvestDisplayStatus =>
        harvest.status === "UPCOMING" && this.available(harvest) <= 0 ? "OUT OF STOCK" : harvest.status
    },
    isReservable() {
      return (harvest: Harvest) => harvest.status === "UPCOMING" && this.available(harvest) > 0
    },
    marketplace: (state): Harvest[] => state.items.filter((harvest) => ["UPCOMING", "READY", "COMPLETED"].includes(harvest.status)),
    featured(): Harvest[] {
      return this.marketplace.filter((harvest) => harvest.status === "UPCOMING")
        .sort((a, b) => a.expectedDate.localeCompare(b.expectedDate)).slice(0, 3)
    },
    byFarmer: (state) => (farmerId: string) => state.items.filter((harvest) => harvest.farmerId === farmerId),
  },
  actions: {
    async load() {
      this.loading = true
      this.loadError = null
      try {
        const lookup = useLookupStore()
        this.items = await harvestService.getAll(lookup.apiLookups)
        const users = useUserStore()
        for (const harvest of this.items) {
          if (harvest.farmer) users.upsert(harvest.farmer)
        }
      } catch (error) {
        this.loadError = error instanceof Error ? error.message : "Harvest listings could not be loaded."
      } finally {
        this.loading = false
      }
    },

    async reconcile(sums: Record<string, number>) {
      this.items.forEach((harvest) => { harvest.reservedQuantity = sums[harvest.id] ?? 0 })
    },

    search(query: HarvestQuery = {}): Harvest[] {
      const farmers = useUserStore()
      const text = query.text?.trim().toLowerCase()
      let list = this.marketplace.filter((harvest) => {
        if (text) {
          const farmer = farmers.byId(harvest.farmerId)?.fullName.toLowerCase() ?? ""
          if (!harvest.name.toLowerCase().includes(text) && !farmer.includes(text)) return false
        }
        if (query.location && !harvest.location.toLowerCase().includes(query.location.toLowerCase())) return false
        if (query.dateFrom && harvest.expectedDate < query.dateFrom) return false
        if (query.dateTo && harvest.expectedDate > query.dateTo) return false
        if (query.minPrice !== undefined && harvest.pricePerUnit < query.minPrice) return false
        if (query.maxPrice !== undefined && harvest.pricePerUnit > query.maxPrice) return false
        return true
      })
      const sort = query.sort ?? "date"
      list = [...list].sort((a, b) =>
        sort === "price-asc" ? a.pricePerUnit - b.pricePerUnit
          : sort === "price-desc" ? b.pricePerUnit - a.pricePerUnit
            : sort === "availability" ? this.available(b) - this.available(a)
              : a.expectedDate.localeCompare(b.expectedDate))
      return list
    },

    async create(input: HarvestInput): Promise<Harvest> {
      useAuthStore().requireUser("farmer")
      validate(input)
      const harvest = await harvestService.create(input, "UPCOMING", useLookupStore().apiLookups)
      this.items.unshift(harvest)
      if (harvest.farmer) useUserStore().upsert(harvest.farmer)
      return harvest
    },

    ownedBy(id: string, farmerId: string): Harvest {
      const harvest = this.byId(id)
      if (!harvest) throw new Error("Harvest not found.")
      if (harvest.farmerId !== farmerId) throw new Error("You can only manage your own harvests.")
      return harvest
    },

    async update(id: string, patch: Partial<HarvestInput>) {
      const me = useAuthStore().requireUser("farmer")
      const current = this.ownedBy(id, me.id)
      if (!EDITABLE.includes(current.status)) throw new Error("Only upcoming harvests can be edited.")
      const next: HarvestInput = { ...current, ...patch }
      validate(next)
      if (next.totalQuantity < current.reservedQuantity) {
        throw new Error(`Total quantity cannot be lower than the ${current.reservedQuantity} ${current.unit} already reserved.`)
      }
      const updated = await harvestService.update(id, next, undefined, useLookupStore().apiLookups)
      const index = this.items.findIndex((harvest) => harvest.id === id)
      if (index >= 0) this.items[index] = updated
      return updated
    },

    async restock(id: string, options: { addQuantity: number; expectedDate?: string; pricePerUnit?: number }) {
      const me = useAuthStore().requireUser("farmer")
      const harvest = this.ownedBy(id, me.id)
      if (harvest.status !== "UPCOMING") throw new Error("Only upcoming harvests can be restocked.")
      if (!Number.isFinite(options.addQuantity) || options.addQuantity <= 0) throw new Error("Quantity to add must be greater than zero.")
      if (options.pricePerUnit !== undefined && !(options.pricePerUnit > 0)) throw new Error("Price must be greater than zero.")
      const updated = await this.update(id, {
        totalQuantity: harvest.totalQuantity + options.addQuantity,
        expectedDate: options.expectedDate ?? harvest.expectedDate,
        pricePerUnit: options.pricePerUnit ?? harvest.pricePerUnit,
        description: harvest.description,
      })
      const activeReservations = useReservationStore().forHarvest(id)
        .filter((reservation) => ["PENDING", "CONFIRMED"].includes(reservation.status))
      for (const reservation of activeReservations) {
        await useNotificationStore().push({
          userId: reservation.consumerId,
          audience: "consumer",
          kind: "harvest",
          title: "Harvest details updated",
          message: `${harvest.name} has updated availability. Check the listing for current details.`,
          link: `/consumer/harvests/${harvest.id}`,
        })
      }
      return updated
    },

    async setStatus(id: string, status: Harvest["status"]) {
      const current = this.byId(id)
      if (!current) throw new Error("Harvest not found.")
      const updated = await harvestService.setStatus(id, status, useLookupStore().apiLookups)
      const index = this.items.findIndex((item) => item.id === id)
      if (index >= 0) this.items[index] = updated
      return updated
    },

    async cancel(id: string) {
      const me = useAuthStore().requireUser("farmer")
      const harvest = this.ownedBy(id, me.id)
      if (harvest.status !== "UPCOMING") throw new Error("This harvest can no longer be cancelled.")
      await useReservationStore().cancelAllForHarvest(harvest.id, "The farmer cancelled this harvest.")
      await this.setStatus(id, "CANCELLED")
    },
  },
})
