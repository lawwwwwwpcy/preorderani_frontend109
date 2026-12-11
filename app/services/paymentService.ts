import type { Payment, PaymentMethodKind } from "~/types/payment"
import type { Reservation } from "~/types/reservation"
import type { ApiLookups } from "./apiMappers"
import { mapApiPayment } from "./apiMappers"
import { apiRequest } from "./apiClient"
import { formatPeso } from "~/utils/currency"

const PAYMENT_METHOD_IDS = { gcash: 1, cash: 2 } as const
const PAID_STATUS_ID = 2

function records(value: unknown): unknown[] {
  if (!Array.isArray(value)) throw new Error("The backend returned an invalid payment list.")
  return value
}

function numericId(id: string, label: string): number {
  const parsed = Number(id)
  if (!Number.isSafeInteger(parsed) || parsed <= 0) throw new Error(`The ${label} ID is invalid.`)
  return parsed
}

export const paymentService = {
  async getAll(reservations: Reservation[], lookups: ApiLookups): Promise<Payment[]> {
    const response = await apiRequest<unknown>("/payments")
    return records(response).map((item) => mapApiPayment(item, reservations, lookups))
  },

  async create(reservation: Reservation, method: PaymentMethodKind, reference: string | undefined, lookups: ApiLookups): Promise<Payment> {
    const methodName = method === "gcash" ? "GCASH" : "CASH"
    const paymentMethod = lookups.paymentMethods.find((item) => item.payment_method_name.toUpperCase() === methodName)
    const paid = lookups.paymentStatuses.find((item) => item.payment_status_name.toUpperCase() === "PAID")
    if (lookups.paymentMethods.length > 0 && !paymentMethod) {
      throw new Error(`The backend does not provide the ${methodName} payment method.`)
    }
    if (lookups.paymentStatuses.length > 0 && !paid) {
      throw new Error("The backend does not provide the paid payment status.")
    }
    const body: Record<string, string | number> = {
      pre_order_id: numericId(reservation.id, "pre-order"),
      payment_method_id: paymentMethod?.payment_method_id ?? PAYMENT_METHOD_IDS[method],
      payment_status_id: paid?.payment_status_id ?? PAID_STATUS_ID,
      log_note: `Consumer submitted full payment as paid: ${formatPeso(reservation.total)}`,
    }
    if (reference?.trim()) body.payment_reference = reference.trim()
    const response = await apiRequest<unknown>("/payments", { method: "POST", body })
    return mapApiPayment(response, [reservation], lookups, method, "PAID")
  },
}
