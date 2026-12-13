<script setup lang="ts">
import { useHarvestStore } from '~/stores/harvest.store'
import { useReservationStore } from '~/stores/reservation.store'
import { useUserStore } from '~/stores/user.store'
import { useAuthStore } from '~/stores/auth.store'
import type { Reservation } from '~/types/reservation'
import { initials } from '~/composables/useAuth'
import { formatDateLong } from '~/utils/date'
import { formatPeso } from '~/utils/currency'

/** Harvest readiness: the UPCOMING -> READY -> COMPLETED workflow, quantity overview and confirmed reservations. */
const props = defineProps<{ harvestId: string }>()
const auth = useAuthStore()
const harvests = useHarvestStore()
const reservations = useReservationStore()
const users = useUserStore()
const { success, error } = useToast()

const h = computed(() => {
  const x = harvests.byId(props.harvestId)
  return x && x.farmerId === auth.user?.id ? x : undefined
})
const status = computed(() => h.value!.status)
const available = computed(() => harvests.available(h.value!))
const pct = computed(() => (h.value!.totalQuantity ? Math.round((h.value!.reservedQuantity / h.value!.totalQuantity) * 100) : 0))
const unitWord = computed(() => (h.value?.unit === 'kg' ? 'kilogram' : h.value?.unit ?? ''))
const editable = computed(() => status.value === 'UPCOMING')

const all = computed(() => reservations.forHarvest(props.harvestId))
const accepted = computed(() => all.value.filter((r) => ['CONFIRMED', 'READY', 'COMPLETED'].includes(r.status)))
const pending = computed(() => all.value.filter((r) => r.status === 'PENDING'))
const acceptedQty = computed(() => accepted.value.reduce((s, r) => s + r.quantity, 0))
const consumerName = (reservation: Reservation) => reservation.consumerName
  ?? users.byId(reservation.consumerId)?.fullName
  ?? 'Unknown consumer'

const STEPS = [
  { key: 'UPCOMING', title: 'Accepting reservations', text: 'Consumers can browse and reserve available quantity.' },
  { key: 'READY', title: 'Ready for pickup', text: 'Confirmed consumers receive your pickup details.' },
  { key: 'COMPLETED', title: 'Fulfillment complete', text: 'All pickups are finished and the harvest is closed.' },
] as const
// Same rule as the prototype: a step is "done" once the harvest has moved past it.
const stepState = (s: string, i: number) => ({
  active: s === status.value,
  done: ['READY', 'COMPLETED'].indexOf(status.value) > i - 1,
})

type Dialog = 'ready' | 'complete' | 'cancel' | null
const dialog = ref<Dialog>(null)
const busy = ref(false)
const DIALOGS = computed(() => ({
  ready: {
    title: 'Mark harvest as ready?',
    body: 'Confirmed consumers can arrange pickup once they see the updated status.' +
      (pending.value.length ? ` ${pending.value.length} pending ${pending.value.length === 1 ? 'request' : 'requests'} can no longer be confirmed once the harvest is READY.` : ''),
    confirm: 'Mark as READY', danger: false,
  },
  complete: { title: 'Complete this harvest?', body: 'Use this after all expected pickups have been fulfilled.', confirm: 'Mark as COMPLETED', danger: false },
  cancel: {
    title: 'Cancel this harvest?',
    body: 'All active reservations will be cancelled and the reserved quantity released. This action cannot be undone.',
    confirm: 'Cancel harvest', danger: true,
  },
}))
const run = async () => {
  if (!dialog.value || busy.value) return
  busy.value = true
  try {
    if (dialog.value === 'ready') { await reservations.markHarvestReady(props.harvestId); success('Harvest marked READY.') }
    else if (dialog.value === 'complete') { await reservations.markHarvestCompleted(props.harvestId); success('Harvest marked COMPLETED.') }
    else { await harvests.cancel(props.harvestId); success('Harvest cancelled. Reserved quantities were released.') }
  } catch (e) {
    error(e instanceof Error ? e.message : 'Could not update this harvest.')
  } finally {
    busy.value = false
    dialog.value = null
  }
}
</script>

<template>
  <div v-if="h">
    <AppPageHeader
      back-to="/farmer/harvests" :eyebrow="`Harvest #${h.id}`" :title="h.name"
      subtitle="Manage harvest readiness, reservations, and fulfillment."
    >
      <template #action><AppStatusBadge :status="harvests.displayStatus(h)" /></template>
    </AppPageHeader>
    <div class="harvest-overview">
      <img :src="h.image" :alt="h.name" width="1200" height="800" />
      <div>
        <span>Expected harvest</span>
        <strong>{{ formatDateLong(h.expectedDate) }}</strong>
        <small><AppIcon name="pin" :size="14" /> {{ h.location }}</small>
      </div>
      <div>
        <span>Total quantity</span>
        <strong>{{ h.totalQuantity }} {{ h.unit }}</strong>
        <small>{{ formatPeso(h.pricePerUnit) }} per {{ unitWord }}</small>
      </div>
      <div>
        <span>Reserved</span>
        <strong>{{ h.reservedQuantity }} {{ h.unit }}</strong>
        <small>{{ available }} {{ h.unit }} remaining</small>
      </div>
      <div v-if="editable || status === 'UPCOMING'" style="gap: 8px">
        <AppButton v-if="editable" variant="secondary" @click="navigateTo(`/farmer/harvests/${h.id}/edit`)">Edit details</AppButton>
        <AppButton v-if="status === 'UPCOMING'" variant="secondary" icon="plus" @click="navigateTo(`/farmer/harvests/${h.id}/restock`)">Add stock</AppButton>
      </div>
    </div>
    <div class="readiness-grid">
      <div>
        <div class="content-card readiness-card">
          <div class="dash-title">Harvest workflow</div>
          <p v-if="status === 'CANCELLED'">This harvest was cancelled. Its reservations were released.</p>
          <div v-else class="workflow">
            <div v-for="(step, i) in STEPS" :key="step.key" :class="[stepState(step.key, i).active ? 'active' : '', stepState(step.key, i).done ? 'done' : '']">
              <span><AppIcon v-if="stepState(step.key, i).done && !stepState(step.key, i).active" name="check" :size="14" /><template v-else>{{ i + 1 }}</template></span>
              <p>
                <span class="workflow-title">
                  <strong>{{ step.title }}</strong>
                  <AppStatusBadge v-if="stepState(step.key, i).active" :status="step.key" />
                </span>
                <small>{{ step.text }}</small>
              </p>
            </div>
          </div>
          <div v-if="status === 'UPCOMING' || status === 'READY'" class="workflow-actions">
            <AppButton @click="dialog = status === 'UPCOMING' ? 'ready' : 'complete'">
              {{ status === 'UPCOMING' ? 'Mark harvest READY' : 'Mark harvest COMPLETED' }}
            </AppButton>
            <AppButton v-if="status === 'UPCOMING'" variant="danger" @click="dialog = 'cancel'">Cancel harvest</AppButton>
          </div>
        </div>
        <div class="content-card">
          <div class="section-row">
            <div>
              <div class="dash-title">Confirmed reservations</div>
              <p>{{ accepted.length }} {{ accepted.length === 1 ? 'consumer' : 'consumers' }} · {{ acceptedQty }} {{ h.unit }} total</p>
            </div>
            <AppButton v-if="pending.length" variant="ghost" @click="navigateTo('/farmer/incoming')">
              Review {{ pending.length }} pending {{ pending.length === 1 ? 'request' : 'requests' }}
            </AppButton>
          </div>
          <p v-if="!accepted.length">No confirmed reservations yet.</p>
          <div class="mini-reservations">
            <div v-for="r in accepted" :key="r.id">
              <span class="avatar">{{ initials(consumerName(r)) }}</span>
              <strong>{{ consumerName(r) }}</strong>
              <span>{{ r.quantity }} {{ r.unit }}</span>
              <span>{{ formatPeso(r.total) }}</span>
              <AppStatusBadge :status="r.status" />
            </div>
          </div>
        </div>
      </div>
      <aside>
        <div class="content-card">
          <div class="dash-title">Quantity overview</div>
          <div class="donut" :style="{ '--value': `${pct}%` }"><span>{{ pct }}%</span></div>
          <div class="legend">
            <div><span class="green" />Reserved<strong>{{ h.reservedQuantity }} {{ h.unit }}</strong></div>
            <div><span class="cream" />Remaining<strong>{{ available }} {{ h.unit }}</strong></div>
          </div>
        </div>
        <div class="tip-card">
          <AppIcon name="check" />
          <div>
            <strong>Before marking READY</strong>
            <p>Confirm the harvest is available and your pickup contact details are current.</p>
          </div>
        </div>
      </aside>
    </div>

    <AppConfirmDialog
      v-if="dialog" :open="true" :title="DIALOGS[dialog].title" :body="DIALOGS[dialog].body"
      :confirm-label="DIALOGS[dialog].confirm" :danger="DIALOGS[dialog].danger" :loading="busy"
      :cancel-label="dialog === 'cancel' ? 'Keep harvest' : undefined" @confirm="run" @close="dialog = null"
    />
  </div>
  <AppEmptyState v-else icon="leaf" title="Harvest not found" text="This harvest doesn’t exist or isn’t yours.">
    <AppButton @click="navigateTo('/farmer/harvests')">My harvests</AppButton>
  </AppEmptyState>
</template>
