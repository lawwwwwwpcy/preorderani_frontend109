<script setup lang="ts">
import { usePaymentStore } from '~/stores/payment.store'
import { useUserStore } from '~/stores/user.store'

definePageMeta({ layout: 'consumer', middleware: ['consumer'] })
useHead({ title: 'Receipt · PreOrderAni' })

const route = useRoute()
const id = computed(() => String(route.params.id))
const reservation = useOwnReservation(id)
const payments = usePaymentStore()
const users = useUserStore()
const { store: auth } = useAuth()

const payment = computed(() => payments.byReservation(id.value))
const firstName = computed(() => auth.user?.fullName.split(' ')[0] ?? '')
const farmerFirst = computed(() => (reservation.value ? users.byId(reservation.value.farmerId)?.fullName.split(' ')[0] : '') ?? 'The farmer')
const print = () => window.print()
</script>

<template>
  <div v-if="reservation && payment && auth.user">
    <AppPageHeader
      eyebrow="Full payment record" title="Payment details submitted"
      :subtitle="`The backend generated an invoice and recorded the full payment details for ${auth.user.email}.`"
    />
    <div class="receipt-wrap">
      <div class="receipt-success">
        <span><AppIcon name="check" :size="30" /></span>
        <div>
          <strong>Thank you, {{ firstName }}!</strong>
          <p>Your full payment details are recorded. Confirm receipt of the full amount with {{ farmerFirst }}.</p>
        </div>
      </div>
      <ReceiptCard :reservation="reservation" :payment="payment" />
      <div class="receipt-actions">
        <AppButton variant="secondary" icon="receipt" @click="print">Print receipt</AppButton>
        <AppButton @click="navigateTo('/consumer/reservations')">View my reservations</AppButton>
      </div>
    </div>
  </div>
  <AppEmptyState
    v-else-if="reservation" icon="receipt" title="No receipt yet"
    text="No payment record has been submitted for this pre-order."
  >
    <AppButton @click="navigateTo(['CONFIRMED', 'READY'].includes(reservation.status) ? `/consumer/payment/${reservation.id}` : `/consumer/reservations/${reservation.id}`)">
      {{ ['CONFIRMED', 'READY'].includes(reservation.status) ? 'Submit full payment details' : 'View reservation' }}
    </AppButton>
  </AppEmptyState>
  <AppEmptyState v-else icon="search" title="Receipt not found" text="This reservation doesn’t exist or isn’t yours.">
    <AppButton @click="navigateTo('/consumer/reservations')">My reservations</AppButton>
  </AppEmptyState>
</template>
