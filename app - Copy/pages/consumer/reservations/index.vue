<script setup lang="ts">
import type { ReservationStatus } from '~/types/reservation'
import { useReservationStore } from '~/stores/reservation.store'
import { usePaymentStore } from '~/stores/payment.store'

definePageMeta({ layout: 'consumer', middleware: ['consumer'] })
useHead({ title: 'My reservations · PreOrderAni' })

const { store: auth } = useAuth()
const reservations = useReservationStore()
const payments = usePaymentStore()
const { success, error } = useToast()

type Tab = 'Active' | 'Confirmed' | 'Completed' | 'Cancelled'
const tabs: Tab[] = ['Active', 'Confirmed', 'Completed', 'Cancelled']
// "Active" covers everything in flight; "Confirmed" lists only confirmed ones (as in the prototype).
const TAB_STATUSES: Record<Tab, ReservationStatus[]> = {
  Active: ['PENDING', 'CONFIRMED', 'READY'], Confirmed: ['CONFIRMED'], Completed: ['COMPLETED'], Cancelled: ['CANCELLED'],
}
const tab = ref<Tab>('Active')
const mine = computed(() => reservations.forConsumer(auth.user!.id))
const listFor = (t: Tab) => mine.value.filter((r) => TAB_STATUSES[t].includes(r.status))
const shown = computed(() => listFor(tab.value))

const cancelId = ref<string | null>(null)
const cancelling = ref(false)
const cancelingReservation = computed(() => cancelId.value ? reservations.byId(cancelId.value) : undefined)
const cancelingPayment = computed(() => cancelingReservation.value ? payments.byReservation(cancelingReservation.value.id) : undefined)
const cancelDialogBody = computed(() => cancelingPayment.value
  ? 'A payment record exists for this reservation. Contact the farmer to arrange cancellation or a refund instead of removing the reservation.'
  : 'This permanently removes the reservation and releases its quantity. This action cannot be undone.')
const confirmCancel = async () => {
  if (!cancelId.value || cancelling.value) return
  cancelling.value = true
  try {
    await reservations.cancel(cancelId.value, 'consumer', {
      loaded: payments.loaded,
      hasPaymentRecord: Boolean(payments.byReservation(cancelId.value)),
    })
    success('Reservation cancelled and removed. The app does not process refunds.')
    cancelId.value = null
  } catch (e) {
    error(e instanceof Error ? e.message : 'Could not cancel this reservation.')
    cancelId.value = null
  } finally {
    cancelling.value = false
  }
}
</script>

<template>
  <div v-if="auth.user">
    <AppPageHeader title="My reservations" subtitle="Follow your produce from reservation to pickup.">
      <template #action><AppButton icon="plus" @click="navigateTo('/consumer/marketplace')">New reservation</AppButton></template>
    </AppPageHeader>
    <div class="tabs" role="tablist">
      <button v-for="t in tabs" :key="t" type="button" role="tab" :aria-selected="tab === t" :class="tab === t ? 'active' : ''" @click="tab = t">
        {{ t }}<span>{{ listFor(t).length }}</span>
      </button>
    </div>
    <div v-if="shown.length" class="reservation-list">
      <ReservationCard v-for="r in shown" :key="r.id" :reservation="r" :variant="(tab.toLowerCase() as 'active')" @cancel="cancelId = $event" />
    </div>
    <AppEmptyState v-else icon="bag" :title="`No ${tab.toLowerCase()} reservations`" :text="tab === 'Active' ? 'Reserve a harvest to see it here.' : 'Nothing to show here yet.'">
      <AppButton v-if="tab === 'Active'" @click="navigateTo('/consumer/marketplace')">Browse harvests</AppButton>
    </AppEmptyState>

    <AppConfirmDialog
      :open="!!cancelId" title="Cancel this reservation?" :body="cancelDialogBody"
      confirm-label="Cancel and remove" danger :loading="cancelling" @confirm="confirmCancel" @close="cancelId = null"
    />
  </div>
</template>
