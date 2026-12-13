import type { MaybeRefOrGetter } from "vue"
import { useAuthStore } from "~/stores/auth.store"
import { useReservationStore } from "~/stores/reservation.store"

/**
 * The reservation with this id, only if it belongs to the signed-in account
 * (as consumer by default, or as the farmer who owns the harvest). Otherwise undefined: treated as "not found".
 */
export function useOwnReservation(id: MaybeRefOrGetter<string>, as: "consumer" | "farmer" = "consumer") {
  const auth = useAuthStore()
  const reservations = useReservationStore()
  return computed(() => {
    const r = reservations.byId(toValue(id))
    if (!r || !auth.user) return undefined
    return (as === "consumer" ? r.consumerId : r.farmerId) === auth.user.id ? r : undefined
  })
}
