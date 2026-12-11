<script setup lang="ts">
import { useHarvestStore } from '~/stores/harvest.store'
import { useReservationStore } from '~/stores/reservation.store'
import { useUserStore } from '~/stores/user.store'
import { formatDateLong } from '~/utils/date'
import { formatPeso } from '~/utils/currency'

definePageMeta({ layout: 'consumer', middleware: ['consumer'] })
useHead({ title: 'Confirm your reservation · PreOrderAni' })

const route = useRoute()
const id = computed(() => String(route.params.id))
const harvests = useHarvestStore()
const reservations = useReservationStore()
const users = useUserStore()
const { store: auth } = useAuth()
const { success, error } = useToast()

const h = computed(() => harvests.byId(id.value))
const activeReservation = computed(() => auth.user
  ? reservations.activeForConsumerAndHarvest(auth.user.id, id.value)
  : undefined)
const farmer = computed(() => (h.value ? users.byId(h.value.farmerId) : undefined))
const farmerFirst = computed(() => farmer.value?.fullName.split(' ')[0] ?? 'the farmer')
const available = computed(() => (h.value ? harvests.available(h.value) : 0))
const reservable = computed(() => !!h.value && harvests.isReservable(h.value))
// Quantity arrives from the harvest page (?qty=) and is re-validated against live stock here.
const quantity = computed(() => Math.max(1, Math.min(available.value, Math.floor(Number(route.query.qty)) || 10)))
const total = computed(() => Math.round(quantity.value * (h.value?.pricePerUnit ?? 0) * 100) / 100)
const detailPath = computed(() => ({ path: `/consumer/harvests/${id.value}`, query: { qty: String(quantity.value) } }))
const emptyTitle = computed(() => h.value ? 'This harvest isn’t accepting reservations' : 'Harvest not found')
const emptyText = computed(() => h.value
  ? 'It may be sold out, ready for pickup or closed. Browse other harvests instead.'
  : 'This harvest doesn’t exist or is no longer listed.')

const submitting = ref(false)
const submit = async () => {
  if (submitting.value) return
  if (activeReservation.value) {
    error('You already have an active pre-order for this harvest.')
    await navigateTo(`/consumer/reservations/${activeReservation.value.id}`)
    return
  }
  submitting.value = true
  try {
    const r = await reservations.create(id.value, quantity.value)
    success('Pre-order submitted.')
    await navigateTo(`/consumer/reservations/${r.id}`)
  } catch (e) {
    error(e instanceof Error ? e.message : 'Could not submit your reservation.')
  } finally {
    submitting.value = false
  }
}
</script>

<template>
  <AppEmptyState
    v-if="h && activeReservation" icon="bag" title="Active pre-order already exists"
    text="You already have an active pre-order for this harvest. You can place another after it is completed or cancelled."
  >
    <AppButton @click="navigateTo(`/consumer/reservations/${activeReservation.id}`)">View pre-order</AppButton>
  </AppEmptyState>
  <div v-else-if="h && farmer && reservable">
    <AppPageHeader
      :back-to="detailPath.path + `?qty=${quantity}`" eyebrow="Final step" title="Confirm your reservation"
      subtitle="Review the details before sending your request to the farmer."
    />
    <div class="confirm-layout">
      <div class="content-card">
        <ReservationSummary
          :image="h.image" :image-alt="h.name" :eyebrow="`${farmer.fullName}’s harvest`" :title="h.name"
          :sub="h.location" sub-icon="pin"
          :lines="[
            { label: 'Expected harvest', value: formatDateLong(h.expectedDate) },
            { label: 'Reserved quantity', value: `${quantity} ${h.unit}` },
            { label: 'Price per unit', value: `${formatPeso(h.pricePerUnit)} / ${h.unit}` },
            { label: 'Estimated total', value: formatPeso(total), total: true },
          ]"
        />
      </div>
      <aside>
        <div class="content-card info-card">
          <span><AppIcon name="pin" /></span>
          <div>
            <strong>Pickup information</strong>
            <p>Pickup will be arranged directly with {{ farmerFirst }} after the harvest is marked READY.</p>
            <small>{{ h.location }}</small>
          </div>
        </div>
        <div class="content-card what-next">
          <div class="dash-title">What happens next?</div>
          <div><span>1</span><p><strong>Request sent</strong>Your reservation starts as PENDING.</p></div>
          <div><span>2</span><p><strong>Farmer confirms</strong>{{ farmerFirst }} reviews and confirms availability.</p></div>
          <div><span>3</span><p><strong>After confirmation</strong>You can pay the full order total once the farmer confirms your request.</p></div>
        </div>
        <AppButton class="full" :loading="submitting" @click="submit">Submit pre-order request</AppButton>
        <AppButton variant="ghost" class="full" :disabled="submitting" @click="navigateTo(detailPath)">Go back and edit</AppButton>
      </aside>
    </div>
  </div>
  <AppEmptyState
    v-else icon="search" :title="emptyTitle" :text="emptyText"
  >
    <AppButton @click="navigateTo('/consumer/marketplace')">Browse harvests</AppButton>
  </AppEmptyState>
</template>
