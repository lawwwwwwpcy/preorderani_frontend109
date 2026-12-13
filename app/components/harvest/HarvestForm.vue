<script setup lang="ts">
import type { HarvestInput } from '~/types/harvest'
import { useAuthStore } from '~/stores/auth.store'
import { useHarvestStore } from '~/stores/harvest.store'
import { useLookupStore } from '~/stores/lookup.store'
import { PHOTOS } from '~/utils/photos'
import { todayIso } from '~/utils/date'
import { fileToResizedDataUrl } from '~/utils/image'

/** "Post a harvest" (no harvestId) and "Edit harvest" (with harvestId). */
const props = defineProps<{ harvestId?: string }>()
const auth = useAuthStore()
const harvests = useHarvestStore()
const lookups = useLookupStore()
const { success, error: toastError } = useToast()

const PLACEHOLDER = 'Select a crop'
const CUSTOM_CROP = '__custom_crop__'
const edit = computed(() => !!props.harvestId)
const harvest = computed(() => (props.harvestId ? harvests.byId(props.harvestId) : undefined))
const canEdit = computed(() => !edit.value || (!!harvest.value && harvest.value.farmerId === auth.user?.id && harvest.value.status === 'UPCOMING'))
const hasReservations = computed(() => (harvest.value?.reservedQuantity ?? 0) > 0)

const form = reactive({
  crop: PLACEHOLDER, customCropName: '', unit: 'kg', unitTouched: false,
  totalQuantity: '', pricePerUnit: '', description: '', expectedDate: '', location: '',
})
const errors = reactive<Record<string, string>>({})
const selectedImage = ref('')
const imageError = ref('')
const cropLoading = ref(false)
const cropError = ref('')

const h0 = harvest.value
if (h0) {
  const knownCrop = lookups.crops.some((crop) => crop.crop_name === h0.name)
  Object.assign(form, {
    crop: knownCrop ? h0.name : CUSTOM_CROP,
    customCropName: knownCrop ? '' : h0.name,
    unit: h0.unit, unitTouched: true,
    totalQuantity: String(h0.totalQuantity), pricePerUnit: String(h0.pricePerUnit), description: h0.description,
    expectedDate: h0.expectedDate, location: h0.location,
  })
} else {
  form.location = auth.user?.location ?? ''
}

const cropChoice = computed(() => lookups.crops.find((crop) => crop.crop_name === form.crop))
const cropOptions = computed(() => [
  PLACEHOLDER,
  ...lookups.crops.map((crop) => crop.crop_name),
  { label: 'Other / enter manually', value: CUSTOM_CROP },
])
const unitOptions = computed(() => lookups.units.map((unit) => ({ label: `${unit.unit_label} (${unit.unit_code})`, value: unit.unit_code })))
const hasUpcomingStatus = computed(() => lookups.harvestStatuses.some((status) => status.harvest_status_name.toUpperCase() === 'UPCOMING'))
const canSave = computed(() => unitOptions.value.length > 0
  && (edit.value || hasUpcomingStatus.value || lookups.harvestStatuses.length === 0))
const listingName = computed(() => cropChoice.value?.crop_name ?? (form.crop === CUSTOM_CROP ? form.customCropName.trim() : ''))
const previewImage = computed(() => {
  const crop = cropChoice.value?.crop_name.toLowerCase() ?? ''
  if (crop.includes('tomato')) return PHOTOS.tomatoes
  if (crop.includes('eggplant')) return PHOTOS.eggplant
  if (crop.includes('banana')) return PHOTOS.bananas
  return PHOTOS.hero
})
const displayedImage = computed(() => selectedImage.value || (edit.value ? harvest.value?.image : undefined) || previewImage.value)
const refreshCrops = async () => {
  if (cropLoading.value) return
  cropLoading.value = true
  cropError.value = ''
  try {
    await lookups.loadCrops()
  } catch (e) {
    cropError.value = e instanceof Error ? e.message : 'Could not load crop choices.'
  } finally {
    cropLoading.value = false
  }
}
onMounted(refreshCrops)

const chooseImage = async (event: Event) => {
  const input = event.currentTarget
  if (!(input instanceof HTMLInputElement)) return
  const file = input.files?.[0]
  imageError.value = ''
  if (!file) return
  try {
    selectedImage.value = await fileToResizedDataUrl(file)
  } catch (e) {
    selectedImage.value = ''
    imageError.value = e instanceof Error ? e.message : 'Could not preview this image.'
    input.value = ''
  }
}
watch(() => form.crop, () => {
  if (!form.unitTouched && cropChoice.value) {
    form.unit = lookups.units.find((unit) => unit.unit_id === cropChoice.value?.default_unit_id)?.unit_code ?? form.unit
  }
})

const validate = () => {
  Object.keys(errors).forEach((k) => delete errors[k])
  if (imageError.value) return false
  if (!listingName.value) errors.crop = form.crop === CUSTOM_CROP ? 'Enter a product name.' : 'Select a crop or choose manual entry.'
  const qty = Number(form.totalQuantity)
  if (!form.totalQuantity || !Number.isInteger(qty) || qty <= 0) errors.totalQuantity = 'Enter a whole number greater than zero.'
  else if (harvest.value && qty < harvest.value.reservedQuantity) errors.totalQuantity = `Can’t be lower than the ${harvest.value.reservedQuantity} ${harvest.value.unit} already reserved.`
  const price = Number(form.pricePerUnit)
  if (!form.pricePerUnit || !(price > 0)) errors.pricePerUnit = 'Enter a price greater than zero.'
  if (!form.expectedDate) errors.expectedDate = 'Choose the expected harvest date.'
  else if (form.expectedDate !== harvest.value?.expectedDate && form.expectedDate < todayIso()) errors.expectedDate = 'Choose today or a future date.'
  if (!form.location.trim()) errors.location = 'Enter the harvest location.'
  return Object.keys(errors).length === 0
}

const saving = ref(false)
const submit = async () => {
  if (saving.value || !validate()) return
  saving.value = true
  const input: HarvestInput = {
    name: listingName.value, unit: form.unit, totalQuantity: Number(form.totalQuantity), pricePerUnit: Number(form.pricePerUnit),
    description: form.description.trim(), image: selectedImage.value, expectedDate: form.expectedDate, location: form.location.trim(),
  }
  try {
    if (edit.value) await harvests.update(props.harvestId!, input)
    else await harvests.create(input)
    success(edit.value ? 'Harvest updated.' : 'Harvest published.')
    await navigateTo('/farmer/harvests')
  } catch (e) {
    toastError(e instanceof Error ? e.message : 'Could not save this harvest.')
  } finally {
    saving.value = false
  }
}
</script>

<template>
  <div v-if="canEdit">
    <AppPageHeader
      back-to="/farmer/harvests" :eyebrow="edit ? `Harvest #${harvestId}` : 'New listing'" :title="edit ? 'Edit harvest' : 'Post a harvest'"
      :subtitle="edit ? 'Update permitted details before the harvest is marked ready.' : 'Tell consumers what you are growing and when it will be ready.'"
    />
    <div class="form-page">
      <div class="content-card form-card">
        <div class="form-section-head">
          <span>1</span>
          <div>
            <div class="dash-title">Crop details</div>
            <p>Describe what you are offering.</p>
          </div>
        </div>
        <div class="form-grid harvest-form-grid" :class="{ 'harvest-form-grid--custom': form.crop === CUSTOM_CROP }">
          <AppSelect
            v-model="form.crop" label="Crop" :options="cropOptions"
            :error="form.crop === CUSTOM_CROP ? undefined : errors.crop"
          />
          <AppInput
            v-if="form.crop === CUSTOM_CROP" v-model="form.customCropName"
            label="Product name" placeholder="Enter the crop name" :error="errors.crop"
          />
          <AppSelect
            v-model="form.unit" label="Unit" :options="unitOptions" :disabled="hasReservations || !unitOptions.length"
            :hint="!unitOptions.length ? 'Measurement units are unavailable from the backend.' : hasReservations ? 'The unit is locked while there are reservations.' : undefined" @update:model-value="form.unitTouched = true"
          />
          <AppInput v-model="form.totalQuantity" label="Total harvest quantity" type="number" placeholder="e.g. 100" :min="1" step="1" :error="errors.totalQuantity" />
          <AppInput class="harvest-price-field" v-model="form.pricePerUnit" label="Price per unit" type="number" placeholder="₱ 0.00" :min="0" step="0.01" :error="errors.pricePerUnit" />
        </div>
        <div v-if="cropError" class="field-error" role="alert">
          {{ cropError }}
          <AppButton variant="ghost" :loading="cropLoading" @click="refreshCrops">Retry crop choices</AppButton>
        </div>
        <p v-else-if="cropLoading" class="field-hint">Loading crop choices…</p>
        <p v-if="!canSave" class="field-error" role="alert">
          {{ !unitOptions.length ? 'The backend did not return any measurement units. Publishing is disabled until unit data is available.' : 'The backend does not provide the UPCOMING harvest status required to publish.' }}
        </p>
        <AppTextarea class="harvest-description" v-model="form.description" label="Crop description" placeholder="Share quality, growing practices, or suggested uses..." />
        <div class="upload-box">
          <img :src="displayedImage" alt="Selected crop image preview" width="72" height="72" style="width: 72px; height: 72px; border-radius: 9px; object-fit: cover" />
          <div>
            <strong>Crop product photo</strong>
            <p>Choose a PNG or JPG (up to 5 MB). Photos are compressed to fit the upload limit.</p>
            <input type="file" accept="image/png,image/jpeg" aria-label="Upload crop product photo" @change="chooseImage" />
            <div v-if="imageError" class="field-error image-upload-error" role="alert">{{ imageError }}</div>
          </div>
        </div>
      </div>
      <div class="content-card form-card">
        <div class="form-section-head">
          <span>2</span>
          <div>
            <div class="dash-title">Harvest &amp; pickup</div>
            <p>Let consumers know when and where to collect produce.</p>
          </div>
        </div>
        <div class="form-grid">
          <AppInput v-model="form.expectedDate" label="Expected harvest date" type="date" :error="errors.expectedDate" />
          <AppInput v-model="form.location" label="Harvest location" placeholder="Barangay, city or municipality" :error="errors.location" />
        </div>
        <div class="form-note">
          <AppIcon name="calendar" />
          <p><strong>Choose a future date.</strong> You can mark the harvest READY earlier or later when the crop is actually available.</p>
        </div>
      </div>
      <div class="sticky-form-actions">
        <AppButton variant="secondary" :disabled="saving" @click="navigateTo('/farmer/harvests')">Cancel</AppButton>
        <AppButton :loading="saving" :disabled="!canSave" @click="submit">{{ edit ? 'Save changes' : 'Publish harvest' }}</AppButton>
      </div>
    </div>
  </div>
  <AppEmptyState
    v-else icon="leaf" :title="harvest ? 'This harvest can’t be edited' : 'Harvest not found'"
    :text="harvest ? 'Only upcoming harvests that belong to you can be edited.' : 'This harvest doesn’t exist or isn’t yours.'"
  >
    <AppButton @click="navigateTo('/farmer/harvests')">My harvests</AppButton>
  </AppEmptyState>
</template>
