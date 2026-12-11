<script setup lang="ts">
import { useHarvestStore } from '~/stores/harvest.store'
import { usePaymentStore } from '~/stores/payment.store'
import { useReservationStore } from '~/stores/reservation.store'
import { useUserStore } from '~/stores/user.store'
import { initials } from '~/composables/useAuth'
import { formatDateLong, formatMonthYear } from '~/utils/date'
import { formatPeso } from '~/utils/currency'

definePageMeta({ layout: 'farmer', middleware: ['farmer'] })
useHead({ title: 'Reservation request · PreOrderAni' })

const route = useRoute()
const id = computed(() => String(route.params.id))
const reservation = useOwnReservation(id, 'farmer')
const reservations = useReservationStore()
const payments = usePaymentStore()
const harvests = useHarvestStore()
const users = useUserStore()
const { store: auth } = useAuth()
const { success, error } = useToast()

const r = computed(() => reservation.value!)
const harvest = computed(() => harvests.byId(r.value.harvestId))
const payment = computed(() => payments.byReservation(r.value.id))
const consumer = computed(() => users.byId(r.value.consumerId))
const consumerName = computed(() => r.value.consumerName ?? consumer.value?.fullName ?? 'Unknown consumer')
const first = computed(() => consumerName.value.split(' ')[0]!)
const available = computed(() => (harvest.value ? harvests.available(harvest.value) : 0))
// A PENDING request can be confirmed only while its harvest is still UPCOMING.
const canDecide = computed(() => r.value.status === 'PENDING' && harvest.value?.status === 'UPCOMING')

const subtitle = computed(() => ({
  PENDING: canDecide.value ? `Review ${first.value}’s request and confirm available quantity.` : `${first.value}’s request can no longer be confirmed because the harvest is no longer upcoming.`,
  CONFIRMED: `You confirmed ${first.value}’s request. Update the harvest status when it is ready.`,
  READY: `The harvest is READY. Mark the pickup completed once ${first.value} collects the produce.`,
  COMPLETED: `${first.value} picked up this order.`,
  CANCELLED: 'This reservation was cancelled.',
}[r.value.status]))

type Dialog = 'decline' | 'cancel' | 'pickup' | null
const dialog = ref<Dialog>(null)
const busy = ref(false)
const DIALOGS = {
  decline: { title: 'Decline this request?', body: 'The reserved quantity is released. This action cannot be undone.', confirm: 'Decline request', danger: true, keep: 'Keep request' },
  cancel: { title: 'Cancel this pre-order?', body: 'The reserved quantity will be released. This action cannot be undone.', confirm: 'Cancel pre-order', danger: true, keep: 'Keep current status' },
  pickup: { title: 'Mark pickup as completed?', body: 'Use this once the consumer has collected their produce.', confirm: 'Mark as COMPLETED', danger: false, keep: 'Not yet' },
} as const

const confirmRequest = async () => {
  if (busy.value) return
  busy.value = true
  try {
    await reservations.confirm(id.value)
    success('Pre-order confirmed.')
    await navigateTo('/farmer/incoming')
  } catch (e) {
    error(e instanceof Error ? e.message : 'Could not confirm this reservation.')
  } finally {
    busy.value = false
  }
}
const runDialog = async () => {
  if (!dialog.value || busy.value) return
  busy.value = true
  try {
    if (dialog.value === 'pickup') { await reservations.complete(id.value); success('Pickup completed.') }
    else { await reservations.cancel(id.value, 'farmer'); success(dialog.value === 'decline' ? 'Pre-order declined.' : 'Pre-order cancelled. Reserved quantity released.') }
  } catch (e) {
    error(e instanceof Error ? e.message : 'Could not update this reservation.')
  } finally {
    busy.value = false
    dialog.value = null
  }
}
</script>

<template>
  <div v-if="reservation && auth.user">
    <AppPageHeader back-to="/farmer/incoming" :eyebrow="`Reservation #${r.id}`" title="Reservation request" :subtitle="subtitle">
      <template #action><AppStatusBadge :status="r.status" /></template>
    </AppPageHeader>
    <div class="detail-layout">
      <div>
        <div class="content-card consumer-card">
          <span class="avatar profile-avatar">{{ initials(consumerName) }}</span>
          <div>
            <span>Consumer</span>
            <div class="dash-title">{{ consumerName }}</div>
            <p>{{ r.consumerLocation || consumer?.location || 'Location not set' }}<template v-if="consumer?.createdAt"> · Member since {{ formatMonthYear(consumer.createdAt) }}</template></p>
            <p v-if="r.consumerContactNumber || consumer?.contactNumber">{{ r.consumerContactNumber || consumer?.contactNumber }}</p>
          </div>
        </div>
        <div class="content-card">
          <div class="dash-title">Request details</div>
          <div class="summary-lines">
            <div><span>Crop</span><strong>{{ r.cropName }}</strong></div>
            <div><span>Requested quantity</span><strong>{{ r.quantity }} {{ r.unit }}</strong></div>
            <div><span>Price per unit</span><strong>{{ formatPeso(r.pricePerUnit) }} / {{ r.unit }}</strong></div>
            <div><span>Reservation date</span><strong>{{ formatDateLong(r.createdAt) }}</strong></div>
            <div class="total"><span>Estimated total</span><strong>{{ formatPeso(r.total) }}</strong></div>
          </div>
        </div>
      </div>
      <aside>
        <div v-if="payment" class="content-card">
          <div class="dash-title">Payment record</div>
          <div class="summary-lines">
            <div><span>Method</span><strong>{{ payment.method === 'gcash' ? 'GCash' : 'Cash' }}</strong></div>
            <div><span>Status</span><strong>{{ payment.status }}</strong></div>
            <div v-if="payment.reference"><span>Reference</span><strong>{{ payment.reference }}</strong></div>
            <div v-if="payment.invoiceNumber"><span>Invoice</span><strong>#{{ payment.invoiceNumber }}</strong></div>
            <div v-if="payment.invoiceAmount !== undefined"><span>Invoice amount</span><strong>{{ formatPeso(payment.invoiceAmount) }}</strong></div>
          </div>
          <p class="fine-print">The consumer marks payment as paid when submitting their details. No separate farmer confirmation is required.</p>
        </div>
        <div class="content-card decision-card">
          <template v-if="canDecide && harvest">
            <div class="dash-title">Make a decision</div>
            <p>Confirm only if you expect to fulfill the full requested quantity.</p>
            <div class="stock-summary">
              <div>
                <span>Harvest availability</span>
                <strong>{{ available }} {{ harvest.unit }} remaining</strong>
              </div>
              <AppProgress :value="(harvest.reservedQuantity / harvest.totalQuantity) * 100" />
              <div>
                <small>{{ harvest.reservedQuantity }} {{ harvest.unit }} reserved</small>
                <small>{{ harvest.totalQuantity }} {{ harvest.unit }} total</small>
              </div>
            </div>
            <AppButton class="full" :loading="busy" @click="confirmRequest">Confirm {{ r.quantity }} {{ r.unit }} reservation</AppButton>
            <AppButton v-if="reservations.canCancel(r)" variant="danger" class="full" :disabled="busy" @click="dialog = 'decline'">Decline request</AppButton>
            <p v-else-if="reservations.cancellationUnavailable(r)" class="fine-print" role="status">
              This request cannot be declined because the backend does not provide a CANCELLED pre-order status.
            </p>
            <p class="fine-print">Confirming secures this quantity for the consumer. It was already counted as reserved when they submitted the request.</p>
          </template>
          <template v-else>
            <div class="dash-title">Reservation status</div>
            <p>{{ subtitle }}</p>
            <AppButton v-if="r.status === 'READY'" class="full" @click="dialog = 'pickup'">Mark pickup completed</AppButton>
            <AppButton v-if="reservations.canCancel(r)" variant="danger" class="full" @click="dialog = 'cancel'">Cancel reservation</AppButton>
            <p v-if="reservations.cancellationUnavailable(r)" class="fine-print" role="status">
              Cancellation is unavailable because the backend does not provide a CANCELLED pre-order status. No changes were made.
            </p>
            <AppButton v-if="harvest" variant="secondary" class="full" @click="navigateTo(`/farmer/harvests/${harvest.id}/readiness`)">Manage harvest</AppButton>
          </template>
        </div>
      </aside>
    </div>

    <AppConfirmDialog
      v-if="dialog" :open="true" :title="DIALOGS[dialog].title" :body="DIALOGS[dialog].body.replace('{name}', first)"
      :confirm-label="DIALOGS[dialog].confirm" :danger="DIALOGS[dialog].danger" :cancel-label="DIALOGS[dialog].keep"
      :loading="busy" @confirm="runDialog" @close="dialog = null"
    />
  </div>
  <AppEmptyState v-else icon="search" title="Reservation not found" text="This reservation doesn’t exist or isn’t for one of your harvests.">
    <AppButton @click="navigateTo('/farmer/incoming')">Incoming reservations</AppButton>
  </AppEmptyState>
</template>
