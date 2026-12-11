<script setup lang="ts">
import type { Reservation } from '~/types/reservation'
import { useUserStore } from '~/stores/user.store'
import { initials } from '~/composables/useAuth'
import { formatMonthDay } from '~/utils/date'

/** One row of the farmer's "Incoming reservations" list. */
const props = defineProps<{ reservation: Reservation }>()
const users = useUserStore()
const consumer = computed(() => props.reservation.consumerName
  ?? users.byId(props.reservation.consumerId)?.fullName
  ?? 'Unknown consumer')
const open = () => navigateTo(`/farmer/reservations/${props.reservation.id}`)
</script>

<template>
  <article>
    <span class="avatar large">{{ initials(consumer) }}</span>
    <div class="incoming-who">
      <span>Consumer</span>
      <strong>{{ consumer }}</strong>
      <small>Requested {{ formatMonthDay(reservation.createdAt) }}</small>
    </div>
    <div>
      <span>Harvest</span>
      <strong>{{ reservation.cropName }}</strong>
    </div>
    <div>
      <span>Quantity</span>
      <strong>{{ reservation.quantity }} {{ reservation.unit }}</strong>
    </div>
    <AppStatusBadge :status="reservation.status" />
    <div class="incoming-actions">
      <AppButton v-if="reservation.status === 'PENDING'" @click="open">Review request</AppButton>
      <AppButton variant="ghost" @click="open">Details</AppButton>
    </div>
  </article>
</template>
