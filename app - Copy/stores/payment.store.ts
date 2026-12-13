import { defineStore } from "pinia"
import type { Payment, PaymentMethodKind } from "~/types/payment"
import { paymentService } from "~/services/paymentService"
import { useAuthStore } from "./auth.store"
import { useReservationStore } from "./reservation.store"
import { useLookupStore } from "./lookup.store"
import { useNotificationStore } from "./notification.store"
import { formatPeso } from "~/utils/currency"

export const usePaymentStore = defineStore("payment", {
  state: () => ({ items: [] as Payment[], loaded: false, loadError: "" }),
  getters: {
    byReservation: (state) => (reservationId: string) => state.items.find((payment) => payment.reservationId === reservationId),
    forConsumer: (state) => (consumerId: string) => state.items.filter((payment) => payment.consumerId === consumerId),
  },
  actions: {
    async load() {
      useAuthStore().requireUser()
      this.loaded = false
      this.loadError = ""
      try {
        this.items = await paymentService.getAll(useReservationStore().items, useLookupStore().apiLookups)
        this.loaded = true
      } catch (cause) {
        this.loadError = cause instanceof Error ? cause.message : "The backend could not load payment records."
        throw cause
      }
    },

    async record(reservationId: string, method: PaymentMethodKind, reference?: string): Promise<Payment> {
      const consumer = useAuthStore().requireUser("consumer")
      const reservation = useReservationStore().own(reservationId, "consumer")
      if (!["CONFIRMED", "READY"].includes(reservation.status)) {
        throw new Error("Payment information can only be submitted after the farmer confirms this pre-order.")
      }
      if (this.byReservation(reservation.id)) throw new Error("A payment record already exists for this pre-order.")
      const payment = await paymentService.create(reservation, method, reference, useLookupStore().apiLookups)
      this.items.push(payment)
      await useNotificationStore().push({
        userId: reservation.farmerId,
        audience: "farmer",
        kind: "payment",
        title: "Full payment recorded",
        message: `${consumer.fullName} recorded a ${method.toUpperCase()} payment (${formatPeso(reservation.total)}) for pre-order #${reservation.id}.`,
        link: `/farmer/reservations/${reservation.id}`,
      })
      return payment
    },

  },
})
