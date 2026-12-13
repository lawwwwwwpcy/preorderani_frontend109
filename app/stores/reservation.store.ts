import { defineStore } from "pinia"
import type { Reservation, ReservationStatus } from "~/types/reservation"
import { reservationService } from "~/services/reservationService"
import { ACTIVE_RESERVATION_STATUSES, canTransition, HOLDS_INVENTORY } from "~/utils/reservationRules"
import { useAuthStore } from "./auth.store"
import { useHarvestStore } from "./harvest.store"
import { useLookupStore } from "./lookup.store"
import { useNotificationStore } from "./notification.store"
import { useUserStore } from "./user.store"

function hasCancelledStatus() {
  const statuses = useLookupStore().preOrderStatuses
  return statuses.some((status) => status.pre_order_status_name.toUpperCase() === "CANCELLED")
    || statuses.length === 0
}

export const useReservationStore = defineStore("reservation", {
  state: () => ({ items: [] as Reservation[] }),
  getters: {
    byId: (state) => (id: string) => state.items.find((reservation) => reservation.id === id),
    forConsumer: (state) => (consumerId: string) => state.items.filter((item) => item.consumerId === consumerId)
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt)),
    activeForConsumerAndHarvest: (state) => (consumerId: string, harvestId: string) =>
      state.items.find((item) =>
        item.consumerId === consumerId
        && item.harvestId === harvestId
        && ACTIVE_RESERVATION_STATUSES.includes(item.status),
      ),
    forFarmer: (state) => (farmerId: string) => state.items.filter((item) => item.farmerId === farmerId)
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt)),
    forHarvest: (state) => (harvestId: string) => state.items.filter((item) => item.harvestId === harvestId),
    reservedByHarvest: (state): Record<string, number> => {
      const sums: Record<string, number> = {}
      for (const reservation of state.items) {
        if (HOLDS_INVENTORY.includes(reservation.status)) {
          sums[reservation.harvestId] = (sums[reservation.harvestId] ?? 0) + reservation.quantity
        }
      }
      return sums
    },
    canCancel: () => (reservation: Reservation) => canTransition(reservation.status, "CANCELLED")
      && (useAuthStore().user?.role === "consumer"
        || (useAuthStore().user?.role === "farmer" && hasCancelledStatus())),
    cancellationUnavailable: () => (reservation: Reservation) =>
      canTransition(reservation.status, "CANCELLED")
      && useAuthStore().user?.role !== "consumer"
      && !hasCancelledStatus(),
  },
  actions: {
    async load() {
      const auth = useAuthStore()
      const user = auth.requireUser()
      const harvests = useHarvestStore()
      const lookups = useLookupStore()
      this.items = await reservationService.getAll(harvests.items, lookups.apiLookups, user.id)
      await harvests.reconcile(this.reservedByHarvest)
    },

    async refresh() {
      await this.load()
    },

    async updateStatus(reservation: Reservation, status: ReservationStatus) {
      const auth = useAuthStore()
      const actor = auth.requireUser()
      const updated = await reservationService.setStatus(
        reservation.id,
        status,
        useHarvestStore().items,
        useLookupStore().apiLookups,
        auth.requireUser().id,
      )
      const index = this.items.findIndex((item) => item.id === reservation.id)
      if (index >= 0) this.items[index] = updated
      await useHarvestStore().reconcile(this.reservedByHarvest)

      const notifications = useNotificationStore()
      if (status === "CONFIRMED") {
        await notifications.push({
          userId: reservation.consumerId,
          audience: "consumer",
          kind: "reservation",
          title: "Pre-order confirmed",
          message: `${actor.fullName} confirmed your pre-order for ${reservation.cropName}.`,
          link: `/consumer/reservations/${reservation.id}`,
        })
      } else if (status === "CANCELLED") {
        const consumerCancelled = actor.id === reservation.consumerId
        await notifications.push({
          userId: consumerCancelled ? reservation.farmerId : reservation.consumerId,
          audience: consumerCancelled ? "farmer" : "consumer",
          kind: "reservation",
          title: "Pre-order cancelled",
          message: `${actor.fullName} cancelled the pre-order for ${reservation.cropName}.`,
          link: consumerCancelled ? `/farmer/reservations/${reservation.id}` : `/consumer/reservations/${reservation.id}`,
        })
      } else if (status === "COMPLETED") {
        await notifications.push({
          userId: reservation.consumerId,
          audience: "consumer",
          kind: "reservation",
          title: "Pickup completed",
          message: `The pre-order for ${reservation.cropName} has been marked completed.`,
          link: `/consumer/reservations/${reservation.id}`,
        })
      }
      return updated
    },

    async create(harvestId: string, quantity: number): Promise<Reservation> {
      const me = useAuthStore().requireUser("consumer")
      const harvests = useHarvestStore()
      const harvest = harvests.byId(harvestId)
      if (!harvest) throw new Error("Harvest not found.")
      if (!harvests.isReservable(harvest)) throw new Error("This harvest is not accepting reservations.")
      if (this.activeForConsumerAndHarvest(me.id, harvest.id)) {
        throw new Error("You already have an active pre-order for this harvest. You can reserve it again after the current pre-order is completed or cancelled.")
      }
      if (!Number.isInteger(quantity) || quantity <= 0) throw new Error("Please enter a whole quantity greater than zero.")
      const available = harvests.available(harvest)
      if (quantity > available) throw new Error(`Only ${available} ${harvest.unit} available.`)

      const reservation = await reservationService.create(
        harvest.id,
        quantity,
        harvests.items,
        useLookupStore().apiLookups,
        me.id,
      )
      this.items.unshift(reservation)
      await harvests.reconcile(this.reservedByHarvest)
      await useNotificationStore().push({
        userId: harvest.farmerId,
        audience: "farmer",
        kind: "reservation",
        title: "New pre-order request",
        message: `${me.fullName} requested ${quantity} ${harvest.unit} of ${harvest.name}.`,
        link: `/farmer/reservations/${reservation.id}`,
      })
      return reservation
    },

    own(id: string, role: "consumer" | "farmer"): Reservation {
      const me = useAuthStore().requireUser(role)
      const reservation = this.byId(id)
      if (!reservation) throw new Error("Pre-order not found.")
      if ((role === "consumer" ? reservation.consumerId : reservation.farmerId) !== me.id) {
        throw new Error("You do not have access to this pre-order.")
      }
      return reservation
    },

    async confirm(id: string) {
      const reservation = this.own(id, "farmer")
      const harvest = useHarvestStore().byId(reservation.harvestId)
      if (harvest?.status !== "UPCOMING") throw new Error("Pre-orders can only be confirmed while the harvest is upcoming.")
      await this.updateStatus(reservation, "CONFIRMED")
    },

    async cancel(
      id: string,
      as: "consumer" | "farmer",
      paymentCheck?: { loaded: boolean; hasPaymentRecord: boolean },
    ) {
      const reservation = this.own(id, as)
      if (!canTransition(reservation.status, "CANCELLED")) {
        throw new Error(`A ${reservation.status.toLowerCase()} pre-order cannot be cancelled.`)
      }
      if (as === "consumer") {
        if (!paymentCheck?.loaded) {
          throw new Error("Payment status could not be verified, so this reservation was not removed. Please reload and try again.")
        }
        if (paymentCheck.hasPaymentRecord) {
          throw new Error("This reservation has a payment record. Contact the farmer to arrange cancellation or a refund.")
        }
        await reservationService.remove(reservation.id)
        this.items = this.items.filter((item) => item.id !== reservation.id)
        await useHarvestStore().reconcile(this.reservedByHarvest)
        return
      }
      if (!hasCancelledStatus()) {
        throw new Error("The backend does not provide a CANCELLED pre-order status. Your reservation and payment were not changed.")
      }
      await this.updateStatus(reservation, "CANCELLED")
    },

    async cancelAllForHarvest(harvestId: string, _reason: string) {
      for (const reservation of this.forHarvest(harvestId)) {
        if (canTransition(reservation.status, "CANCELLED")) await this.updateStatus(reservation, "CANCELLED")
      }
    },

    async markHarvestReady(harvestId: string) {
      const me = useAuthStore().requireUser("farmer")
      const harvests = useHarvestStore()
      const harvest = harvests.ownedBy(harvestId, me.id)
      if (harvest.status !== "UPCOMING") throw new Error("Only an upcoming harvest can be marked ready.")
      const confirmed = this.forHarvest(harvestId).filter((reservation) => reservation.status === "CONFIRMED")
      await harvests.setStatus(harvestId, "READY")
      await this.load()
      for (const reservation of confirmed) {
        await useNotificationStore().push({
          userId: reservation.consumerId,
          audience: "consumer",
          kind: "harvest",
          title: "Harvest ready for pickup",
          message: `${harvest.name} is ready. Contact the farmer to arrange pickup.`,
          link: `/consumer/reservations/${reservation.id}`,
        })
      }
    },

    async complete(id: string) {
      const reservation = this.own(id, "farmer")
      if (reservation.status !== "READY" && reservation.status !== "CONFIRMED") {
        throw new Error("Only confirmed pre-orders for a ready harvest can be completed.")
      }
      await this.updateStatus(reservation, "COMPLETED")
    },

    async markHarvestCompleted(harvestId: string) {
      const me = useAuthStore().requireUser("farmer")
      const harvests = useHarvestStore()
      const harvest = harvests.ownedBy(harvestId, me.id)
      if (harvest.status !== "READY") throw new Error("Only a ready harvest can be marked completed.")
      for (const reservation of this.forHarvest(harvest.id)) {
        if (reservation.status === "PENDING") await this.updateStatus(reservation, "CANCELLED")
        else if (reservation.status === "READY" || reservation.status === "CONFIRMED") {
          await this.updateStatus(reservation, "COMPLETED")
        }
      }
      await harvests.setStatus(harvestId, "COMPLETED")
      await this.refresh()
    },
  },
})
