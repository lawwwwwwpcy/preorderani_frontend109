<script setup lang="ts">
import type { Reservation } from '~/types/reservation'
import { useHarvestStore } from '~/stores/harvest.store'
import { useUserStore } from '~/stores/user.store'
import { formatPeso } from '~/utils/currency'

/** Payment submission summary. The backend records a payment entry but does not process transfers. */
const props = defineProps<{ reservation: Reservation; loading?: boolean; disabled?: boolean }>()
defineEmits<{ (e: 'pay'): void }>()

const harvests = useHarvestStore()
const users = useUserStore()
const harvest = computed(() => harvests.byId(props.reservation.harvestId))
const farmerName = computed(() => users.byId(props.reservation.farmerId)?.fullName ?? 'Unknown farmer')
</script>

<template>
  <aside class="content-card payment-summary">
    <div class="dash-title">Payment summary</div>
    <ReservationSummary
      :image="harvest?.image ?? ''" :image-alt="reservation.cropName"
      :eyebrow="`Reservation #${reservation.id}`" :title="reservation.cropName"
      :sub="`${reservation.quantity} ${reservation.unit} · ${farmerName}`"
      :lines="[
        { label: 'Order total', value: formatPeso(reservation.total) },
        { label: 'Full amount due now', value: formatPeso(reservation.total), total: true },
      ]"
    />
    <AppButton class="full" icon="receipt" :loading="loading" :disabled="disabled" @click="$emit('pay')">Submit full payment details</AppButton>
    <p class="fine-print">Submit only after paying the farmer directly. Submitting your payment details marks it as paid.</p>
  </aside>
</template>
