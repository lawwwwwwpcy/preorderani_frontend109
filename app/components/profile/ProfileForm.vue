<script setup lang="ts">
import { initials } from '~/composables/useAuth'
import { useAuthStore } from '~/stores/auth.store'
import { useUserStore } from '~/stores/user.store'
import { formatMonthYear } from '~/utils/date'
import { ACCEPTED_IMAGE_TYPES, fileToResizedDataUrl } from '~/utils/image'
import { getProfilePhoto, setProfilePhoto } from '~/utils/profilePhoto'

/** Profile & settings, shared by consumers and farmers (farmers also get their farm information). */
const auth = useAuthStore()

const user = computed(() => auth.user!)
const isFarmer = computed(() => user.value.role === 'farmer')

const form = reactive({ fullName: '', contactNumber: '', location: '', profileImage: '', farmingExperience: '', bio: '' })
const saveNotice = ref('')
const saving = ref(false)
const imageError = ref('')
const chooseImage = async (event: Event) => {
  const input = event.target as HTMLInputElement
  const file = input.files?.[0]
  if (!file) return
  imageError.value = ''
  try {
    if (!ACCEPTED_IMAGE_TYPES.includes(file.type)) throw new Error('Please choose a PNG or JPG image.')
    form.profileImage = await fileToResizedDataUrl(file, 512, 0.78)
  } catch (cause) {
    imageError.value = cause instanceof Error ? cause.message : 'Could not process that photo.'
  } finally {
    input.value = ''
  }
}
const removeImage = () => {
  form.profileImage = ''
  imageError.value = ''
}
const { success, error } = useToast()
const load = () => {
  const u = user.value
  if (!u) return
  Object.assign(form, {
    fullName: u.fullName, contactNumber: u.contactNumber ?? '', location: u.location ?? '',
    profileImage: u.profileImage ?? getProfilePhoto(u.id) ?? '',
    farmingExperience: u.farmingExperience ?? '', bio: u.bio ?? '',
  })
  saveNotice.value = ''
}
load()
watch(user, (nextUser) => {
  if (nextUser && !saving.value) load()
})
const save = async () => {
  if (saving.value) return
  saving.value = true
  saveNotice.value = ''
  setProfilePhoto(user.value.id, form.profileImage || undefined)
  try {
    await useUserStore().updateProfile(user.value.id, user.value.id, {
      fullName: form.fullName,
      contactNumber: form.contactNumber,
      location: form.location,
      profileImage: form.profileImage,
      ...(isFarmer.value ? { farmingExperience: form.farmingExperience, bio: form.bio } : {}),
    })
    success('Profile updated.')
  } catch (cause) {
    const message = cause instanceof Error ? cause.message : 'Could not update your profile.'
    saveNotice.value = message
    error(message)
  } finally {
    saving.value = false
  }
}
</script>

<template>
  <div class="profile-layout">
    <aside class="profile-summary">
      <div class="profile-summary-content">
        <div class="profile-photo-wrap">
          <img v-if="form.profileImage" :src="form.profileImage" alt="Profile photo" class="avatar profile-avatar profile-avatar-image" />
          <span v-else class="avatar profile-avatar">{{ initials(form.fullName || user.fullName) }}</span>
        </div>
        <div class="profile-photo-actions">
          <label class="profile-photo-upload">
            {{ form.profileImage ? 'Change photo' : 'Add photo' }}
            <input type="file" accept="image/png,image/jpeg" aria-label="Upload profile photo" @change="chooseImage" />
          </label>
          <button v-if="form.profileImage" type="button" class="profile-photo-remove" @click="removeImage">Remove</button>
        </div>
        <p v-if="imageError" class="profile-photo-error" role="alert">{{ imageError }}</p>
        <div class="profile-summary-name">{{ form.fullName || user.fullName }}</div>
        <p class="profile-summary-role">{{ isFarmer ? 'Farmer account' : 'Consumer account' }}<template v-if="user.createdAt"><br />Member since {{ formatMonthYear(user.createdAt) }}</template></p>
        <div class="profile-account-id"><span>Account ID</span><strong>{{ user.accountId }}</strong></div>
      </div>
    </aside>
    <div class="content-card profile-form">
      <div class="profile-editor-heading">
        <span>Profile &amp; settings</span>
        <h1>Personal information</h1>
        <p>Update your contact details and profile information.</p>
      </div>
      <div>
        <div class="form-grid">
          <AppInput v-model="form.fullName" label="Full name" autocomplete="name" />
          <AppInput :model-value="user.email" label="Email address" type="email" disabled hint="Your email is your login and can’t be changed here." />
          <AppInput v-model="form.contactNumber" label="Phone number" type="tel" autocomplete="tel" />
          <AppInput v-model="form.location" label="Location" autocomplete="address-level2" />
        </div>
        <template v-if="isFarmer">
          <div class="form-grid">
            <AppInput v-model="form.farmingExperience" label="Farming experience" />
          </div>
          <AppTextarea v-model="form.bio" label="About your farm" :rows="3" />
        </template>
      </div>
      <div class="form-note">
        <AppIcon name="info" />
        <p>Your updated profile information is saved to your account.</p>
      </div>
      <p v-if="saveNotice" class="field-error form-level" role="status">{{ saveNotice }}</p>
      <div class="form-actions">
        <AppButton variant="secondary" :disabled="saving" @click="load">Reset changes</AppButton>
        <AppButton :loading="saving" @click="save">Save changes</AppButton>
      </div>
    </div>
  </div>
</template>
