<script setup lang="ts">
import type { PaymentMethodKind } from '~/types/payment'
import { usePaymentStore } from '~/stores/payment.store'
import { useUserStore } from '~/stores/user.store'
import { formatPeso } from '~/utils/currency'

definePageMeta({ layout: 'consumer', middleware: ['consumer'] })
useHead({ title: 'Submit payment details · PreOrderAni' })

const route = useRoute()
const id = computed(() => String(route.params.id))
const reservation = useOwnReservation(id)
const payments = usePaymentStore()
const users = useUserStore()
const { success, error } = useToast()

const paid = computed(() => payments.byReservation(id.value))
const payable = computed(() => !!reservation.value && ['CONFIRMED', 'READY'].includes(reservation.value.status) && !paid.value)
const farmer = computed(() => reservation.value ? users.byId(reservation.value.farmerId) : undefined)
const farmerName = computed(() => farmer.value?.fullName ?? 'Farmer')
const gcashNumber = computed(() => farmer.value?.contactNumber?.trim() ?? '')

const method = ref<PaymentMethodKind>('gcash')
const reference = ref('')

const paying = ref(false)
const completed = ref(false) // keeps the form on screen while navigating to the receipt
const pay = async () => {
  if (paying.value || !reservation.value) return
  if (method.value === 'gcash' && !reference.value.trim()) {
    error('Enter the GCash transaction reference after sending the full payment.')
    return
  }
  paying.value = true
  try {
    await payments.record(reservation.value.id, method.value, method.value === 'gcash' ? reference.value : undefined)
    completed.value = true
    success('Full payment recorded.')
    await navigateTo(`/consumer/receipt/${reservation.value.id}`)
  } catch (e) {
    error(e instanceof Error ? e.message : 'Could not record the payment.')
  } finally {
    paying.value = false
  }
}
</script>

<template>
  <div v-if="reservation && (payable || completed)">
    <AppPageHeader
      back-to="/consumer/reservations" eyebrow="Full payment" title="Submit payment details"
      subtitle="After the farmer confirms your reservation, pay the full order total directly to them. Submitting your payment details marks it as paid."
    />
    <div class="payment-layout">
      <div>
        <PaymentMethod v-model="method" :farmer-name="farmerName" :gcash-number="gcashNumber" />
        <div class="content-card">
          <div class="form-section-head">
            <span>2</span>
            <div>
              <div class="dash-title">{{ method === 'gcash' ? 'GCash transaction reference' : 'Cash payment' }}</div>
              <p>
                {{ method === 'gcash'
                  ? `After sending ${formatPeso(reservation.total)} to the farmer through GCash, enter the transaction reference. Submission marks the payment as paid.`
                  : `Pay the full order total (${formatPeso(reservation.total)}) directly to the farmer before submitting. Submission marks it as paid.` }}
              </p>
            </div>
          </div>
          <AppInput
            v-if="method === 'gcash'" v-model="reference" label="Reference number"
            placeholder="e.g. transaction reference" autocomplete="off"
          />
          <p class="fine-print">Only submit after the full amount has been paid directly to the farmer.</p>
        </div>
      </div>
      <PaymentSummary
        :reservation="reservation" :loading="paying" :disabled="method === 'gcash' && !gcashNumber"
        @pay="pay"
      />
    </div>
  </div>
  <AppEmptyState
    v-else-if="reservation && paid" icon="receipt" title="Payment record already submitted"
    text="A payment record already exists for this pre-order."
  >
    <AppButton @click="navigateTo(`/consumer/receipt/${reservation.id}`)">View receipt</AppButton>
  </AppEmptyState>
  <AppEmptyState
    v-else-if="reservation" icon="bag" title="Payment isn’t available"
    :text="reservation.status === 'PENDING'
      ? 'Wait for the farmer to confirm your pre-order before submitting payment details.'
      : 'Payment details can only be submitted after the farmer confirms your pre-order.'"
  >
    <AppButton @click="navigateTo(`/consumer/reservations/${reservation.id}`)">View reservation</AppButton>
  </AppEmptyState>
  <AppEmptyState v-else icon="search" title="Reservation not found" text="This reservation doesn’t exist or isn’t yours.">
    <AppButton @click="navigateTo('/consumer/reservations')">My reservations</AppButton>
  </AppEmptyState>
</template>
