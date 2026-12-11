<script setup lang="ts">
import type { Payment } from '~/types/payment'
import type { Reservation } from '~/types/reservation'
import { useHarvestStore } from '~/stores/harvest.store'
import { useUserStore } from '~/stores/user.store'
import { formatDateTime } from '~/utils/date'
import { formatPeso } from '~/utils/currency'

/** Printable summary of the payment record stored by the backend. */
const props = defineProps<{ reservation: Reservation; payment: Payment }>()
const harvests = useHarvestStore()
const users = useUserStore()
const harvest = computed(() => harvests.byId(props.reservation.harvestId))
const farmerName = computed(() => users.byId(props.reservation.farmerId)?.fullName ?? 'Unknown farmer')
const methodLabel = computed(() => (props.payment.method === 'gcash' ? 'GCash' : 'Cash'))
</script>

<template>
  <div class="receipt-paper">
    <div class="receipt-head">
      <AppLogo compact />
      <div>
        <span>FULL PAYMENT RECORD</span>
        <strong>#{{ payment.id }}</strong>
      </div>
    </div>
    <div class="receipt-details">
      <div><span>Submitted</span><strong>{{ formatDateTime(payment.paidAt) }}</strong></div>
      <div v-if="payment.invoiceNumber"><span>Generated invoice</span><strong>#{{ payment.invoiceNumber }}</strong></div>
      <div v-if="payment.invoiceAmount !== undefined"><span>Invoice amount</span><strong>{{ formatPeso(payment.invoiceAmount) }}</strong></div>
      <div><span>Payment method</span><strong>{{ methodLabel }}</strong></div>
      <div><span>Status</span><strong>{{ payment.status }}</strong></div>
      <div v-if="payment.reference"><span>Reference</span><strong>{{ payment.reference }}</strong></div>
      <div><span>Reservation</span><strong>#{{ reservation.id }}</strong></div>
    </div>
    <div class="receipt-product">
      <img :src="harvest?.image ?? ''" :alt="reservation.cropName" width="1200" height="800" />
      <div>
        <strong>{{ reservation.cropName }}</strong>
        <span>{{ reservation.quantity }} {{ reservation.unit }} × {{ formatPeso(reservation.pricePerUnit) }} · {{ farmerName }}</span>
      </div>
      <strong>{{ formatPeso(reservation.total) }}</strong>
    </div>
    <div class="receipt-totals">
      <div><span>Order total</span><strong>{{ formatPeso(reservation.total) }}</strong></div>
      <div><span>Full payment amount</span><strong>{{ formatPeso(reservation.total) }}</strong></div>
    </div>
    <div class="receipt-note">
      <AppIcon name="receipt" />
      <span>This confirms full payment details were submitted, not that funds were transferred. Confirm receipt of the full amount with the farmer.</span>
    </div>
  </div>
</template>
