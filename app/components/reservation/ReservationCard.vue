<script setup lang="ts">
import type { Reservation } from '~/types/reservation'
import { useHarvestStore } from '~/stores/harvest.store'
import { usePaymentStore } from '~/stores/payment.store'
import { useReservationStore } from '~/stores/reservation.store'
import { useUserStore } from '~/stores/user.store'
import { formatDate, formatMonthDayLong } from '~/utils/date'
import { formatPeso } from '~/utils/currency'

/** The four card styles of "My reservations": Active, Confirmed, Completed and Cancelled. */
const props = defineProps<{ reservation: Reservation; variant: 'active' | 'confirmed' | 'completed' | 'cancelled' }>()
const emit = defineEmits<{ (e: 'cancel', id: string): void }>()

const harvests = useHarvestStore()
const users = useUserStore()
const payments = usePaymentStore()
const reservations = useReservationStore()

const r = computed(() => props.reservation)
const farmer = computed(() => users.byId(r.value.farmerId))
const farmerName = computed(() => farmer.value?.fullName ?? 'Unknown farmer')
const harvest = computed(() => harvests.byId(r.value.harvestId))
const payment = computed(() => payments.byReservation(r.value.id))
const cancellationBlocked = computed(() => !payments.loaded || Boolean(payment.value))
const cancellationBlockMessage = computed(() => !payments.loaded
  ? 'Payment records could not be verified, so cancellation is unavailable. Reload the page and try again.'
  : payment.value
    ? 'A payment record exists for this reservation. Open its details to contact the farmer about cancellation or a refund.'
    : '')
const when = (s: Reservation['status']) => r.value.history.find((h) => h.status === s)?.at
  ?? (r.value.status === s ? r.value.updatedAt : undefined)
const detailsPath = computed(() => `/consumer/reservations/${r.value.id}`)

const activeCopy = computed(() =>
  r.value.status === 'READY' ? 'Ready now\u2014contact the farmer to arrange pickup.'
  : r.value.status === 'CONFIRMED' ? 'Your quantity is secured. Check your reservations for status updates.'
  : 'Waiting for the farmer to confirm your request.')

const cancelReason = computed(() => {
  const note = [...r.value.history].reverse().find((h) => h.status === 'CANCELLED')?.note ?? 'Cancelled'
  return /[.!?]$/.test(note) ? note : `${note}.`
})
</script>

<template>
  <article :class="['reservation-card', variant === 'active' ? '' : `${variant}-card`]">
    <div class="reservation-accent" />
    <div class="reservation-main">
      <div class="reservation-heading">
        <div>
          <span>{{ farmerName }}</span>
          <strong>{{ r.cropName }}</strong>
        </div>
        <AppStatusBadge :status="r.status" />
      </div>

      <template v-if="variant === 'active'">
        <div class="reservation-facts">
          <div><span>Quantity</span><strong>{{ r.quantity }} {{ r.unit }}</strong></div>
          <div><span>Estimated total</span><strong>{{ formatPeso(r.total) }}</strong></div>
          <div><span>Harvest date</span><strong>{{ harvest ? formatDate(harvest.expectedDate) : '' }}</strong></div>
          <div><span>Location</span><strong>{{ harvest?.location }}</strong></div>
        </div>
        <div class="reservation-footer">
          <p>{{ activeCopy }}</p>
          <div>
            <AppButton v-if="reservations.canCancel(r) && !cancellationBlocked" variant="ghost" @click="emit('cancel', r.id)">Cancel</AppButton>
            <AppButton variant="secondary" @click="navigateTo(detailsPath)">View details</AppButton>
          </div>
        </div>
        <p v-if="cancellationBlocked && reservations.canCancel(r)" class="fine-print" role="status">
          {{ cancellationBlockMessage }}
        </p>
        <p v-if="reservations.cancellationUnavailable(r)" class="fine-print" role="status">
          Farmer cancellation is unavailable because the backend does not provide a CANCELLED pre-order status.
        </p>
      </template>

      <template v-else-if="variant === 'confirmed'">
        <div class="reservation-facts">
          <div><span>Confirmation no.</span><strong>#{{ r.id }}</strong></div>
          <div><span>Quantity secured</span><strong>{{ r.quantity }} {{ r.unit }}</strong></div>
          <div><span>Payment status</span><strong>{{ payment?.status ?? 'No payment record' }}</strong></div>
          <div><span>Harvest date</span><strong>{{ harvest ? formatDate(harvest.expectedDate) : '' }}</strong></div>
        </div>
        <div class="reservation-footer">
          <p>Confirmed by {{ farmerName.split(' ')[0] }}<template v-if="when('CONFIRMED')"> on {{ formatMonthDayLong(when('CONFIRMED')!) }}</template>. Check back for harvest status updates.</p>
          <AppButton variant="secondary" @click="navigateTo(detailsPath)">View confirmation</AppButton>
        </div>
      </template>

      <template v-else-if="variant === 'completed'">
        <div class="reservation-facts">
          <div><span>Quantity</span><strong>{{ r.quantity }} {{ r.unit }}</strong></div>
          <div><span>Order total</span><strong>{{ formatPeso(r.total) }}</strong></div>
          <div><span>Picked up</span><strong>{{ when('COMPLETED') ? formatDate(when('COMPLETED')!) : '' }}</strong></div>
          <div><span>Reviews</span><strong>Share your experience</strong></div>
        </div>
        <div class="reservation-footer">
          <p>How was the produce and pickup? Leave a review for this completed pre-order.</p>
          <div>
            <AppButton icon="star" @click="navigateTo(`/consumer/reviews/${r.id}`)">Leave a review</AppButton>
            <AppButton variant="secondary" @click="navigateTo(detailsPath)">View details</AppButton>
          </div>
        </div>
      </template>

      <template v-else>
        <div class="reservation-facts">
          <div><span>Reservation</span><strong>#{{ r.id }}</strong></div>
          <div><span>Quantity</span><strong>{{ r.quantity }} {{ r.unit }}</strong></div>
          <div><span>Cancelled on</span><strong>{{ when('CANCELLED') ? formatDate(when('CANCELLED')!) : '' }}</strong></div>
          <div><span>Payment status</span><strong>{{ payment?.status ?? 'No payment record' }}</strong></div>
        </div>
        <div class="reservation-footer">
          <p>{{ cancelReason }}</p>
          <AppButton variant="secondary" @click="navigateTo('/consumer/marketplace')">Find another harvest</AppButton>
        </div>
      </template>
    </div>
  </article>
</template>
