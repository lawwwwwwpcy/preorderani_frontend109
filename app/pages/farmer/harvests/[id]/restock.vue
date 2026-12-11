<script setup lang="ts">
import { useHarvestStore } from '~/stores/harvest.store'
import { useLookupStore } from '~/stores/lookup.store'
import { formatPeso } from '~/utils/currency'
import { todayIso } from '~/utils/date'

definePageMeta({ layout: 'farmer', middleware: ['farmer'] })
useHead({ title: 'Restock harvest · PreOrderAni' })

const route = useRoute()
const { store: auth } = useAuth()
const harvests = useHarvestStore()
const lookups = useLookupStore()
const { success, error } = useToast()

const h = computed(() => {
  const x = harvests.byId(String(route.params.id))
  return x && x.farmerId === auth.user?.id ? x : undefined
})
const wasSoldOut = computed(() => !!h.value && harvests.displayStatus(h.value) === 'OUT OF STOCK')

const form = reactive({ quantity: '40', expectedDate: h.value?.expectedDate ?? '', pricePerUnit: String(h.value?.pricePerUnit ?? '') })
const unitOptions = computed(() => lookups.units.map((unit) => ({ label: `${unit.unit_label} (${unit.unit_code})`, value: unit.unit_code })))
const errors = reactive<Record<string, string>>({})
const validate = () => {
  Object.keys(errors).forEach((k) => delete errors[k])
  const q = Number(form.quantity)
  if (!form.quantity || !Number.isInteger(q) || q < 1) errors.quantity = 'Enter a whole number of at least 1.'
  if (!form.expectedDate) errors.expectedDate = 'Choose the expected harvest date.'
  else if (form.expectedDate !== h.value?.expectedDate && form.expectedDate < todayIso()) errors.expectedDate = 'Choose today or a future date.'
  if (!(Number(form.pricePerUnit) > 0)) errors.pricePerUnit = 'Enter a price greater than zero.'
  return !Object.keys(errors).length
}
const valid = computed(() => !!form.quantity && Number(form.quantity) >= 1)
const emptyTitle = computed(() => h.value ? 'This harvest can’t be restocked' : 'Harvest not found')
const emptyText = computed(() => h.value
  ? 'Only upcoming harvests can receive new stock.'
  : 'This harvest doesn’t exist or isn’t yours.')

const saving = ref(false)
const submit = async () => {
  if (saving.value || !h.value || !validate()) return
  saving.value = true
  const { name, unit } = h.value
  try {
    await harvests.restock(h.value.id, {
      addQuantity: Number(form.quantity), expectedDate: form.expectedDate,
      pricePerUnit: Number(form.pricePerUnit),
    })
    success(wasSoldOut.value ? `${name} is back in stock with ${form.quantity} ${unit}.` : `Added ${form.quantity} ${unit} to ${name}.`)
    await navigateTo('/farmer/harvests')
  } catch (e) {
    error(e instanceof Error ? e.message : 'Could not add stock.')
  } finally {
    saving.value = false
  }
}
</script>

<template>
  <div v-if="h && h.status === 'UPCOMING'">
    <AppPageHeader
      back-to="/farmer/harvests" eyebrow="Inventory update" :title="`Restock ${h.name}`"
      subtitle="Add a new available quantity so consumers can pre-order this harvest again."
    />
    <div class="form-page">
      <div class="stock-product-card">
        <img :src="h.image" :alt="h.name" width="1200" height="800" />
        <div>
          <AppStatusBadge :status="harvests.displayStatus(h)" />
          <div class="dash-title">{{ h.name }}</div>
          <p>{{ formatPeso(h.pricePerUnit) }} / {{ h.unit }} · {{ h.location }}</p>
        </div>
        <div>
          <span>Previously listed</span>
          <strong>{{ h.totalQuantity }} {{ h.unit }}</strong>
        </div>
      </div>
      <div class="content-card form-card">
        <div class="form-section-head">
          <span>1</span>
          <div>
            <div class="dash-title">New stock details</div>
            <p>Only add produce you reasonably expect to harvest.</p>
          </div>
        </div>
        <div class="form-grid">
          <AppInput v-model="form.quantity" label="Quantity to add" type="number" :min="1" step="1" hint="This will become available for pre-order immediately." :error="errors.quantity" />
          <AppSelect :model-value="h.unit" label="Unit" :options="unitOptions" disabled hint="The unit stays the same so existing reservations remain accurate." />
          <AppInput v-model="form.expectedDate" label="Expected harvest date" type="date" :error="errors.expectedDate" />
          <AppInput v-model="form.pricePerUnit" :label="`Price per ${h.unit}`" type="number" :min="0" step="0.01" :error="errors.pricePerUnit" />
        </div>
        <div class="form-note">
          <AppIcon name="bell" />
          <p><strong>Stock update:</strong> Consumers with an active pre-order will see an in-app notification when they use this browser.</p>
        </div>
      </div>
      <div class="sticky-form-actions">
        <AppButton variant="secondary" :disabled="saving" @click="navigateTo('/farmer/harvests')">Cancel</AppButton>
        <AppButton icon="plus" :disabled="!valid" :loading="saving" @click="submit">{{ wasSoldOut ? 'Add stock and reopen' : 'Add stock' }}</AppButton>
      </div>
    </div>
  </div>
  <AppEmptyState
    v-else icon="leaf" :title="emptyTitle" :text="emptyText"
  >
    <AppButton @click="navigateTo('/farmer/harvests')">My harvests</AppButton>
  </AppEmptyState>
</template>
