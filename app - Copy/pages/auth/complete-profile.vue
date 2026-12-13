<script setup lang="ts">
import { useAuthStore } from '~/stores/auth.store'
import { useUserStore } from '~/stores/user.store'

definePageMeta({ layout: 'auth', middleware: ['auth'] })
useHead({ title: 'Complete your profile · PreOrderAni' })

const auth = useAuthStore()
const users = useUserStore()
const toast = useToast()
const user = computed(() => auth.user)
const isFarmer = computed(() => user.value?.role === 'farmer')
const form = reactive({
  contactNumber: user.value?.contactNumber ?? '',
  location: user.value?.location ?? '',
  farmingExperience: user.value?.farmingExperience ?? '',
  bio: user.value?.bio ?? '',
})
const errors = reactive({
  contactNumber: '',
  location: '',
  farmingExperience: '',
  bio: '',
  form: '',
})
const saving = ref(false)

watch(user, (profile) => {
  if (!profile || saving.value) return
  form.contactNumber = profile.contactNumber ?? ''
  form.location = profile.location ?? ''
  form.farmingExperience = profile.farmingExperience ?? ''
  form.bio = profile.bio ?? ''
}, { immediate: true })

const validate = () => {
  errors.contactNumber = form.contactNumber.trim() ? '' : 'Please enter your phone number.'
  if (!errors.contactNumber && form.contactNumber.trim().length > 20) {
    errors.contactNumber = 'Phone number must be 20 characters or fewer.'
  }

  errors.location = form.location.trim() ? '' : 'Please enter your location.'
  if (!errors.location && form.location.trim().length > 150) {
    errors.location = 'Location must be 150 characters or fewer.'
  }

  errors.farmingExperience = isFarmer.value && !form.farmingExperience.trim()
    ? 'Please describe your farming experience.'
    : ''
  if (!errors.farmingExperience && isFarmer.value && form.farmingExperience.trim().length > 100) {
    errors.farmingExperience = 'Farming experience must be 100 characters or fewer.'
  }

  errors.bio = isFarmer.value && !form.bio.trim() ? 'Please tell us about your farm.' : ''
  errors.form = ''

  return !errors.contactNumber && !errors.location && !errors.farmingExperience && !errors.bio
}

const submit = async () => {
  if (saving.value || !validate()) return
  const profile = user.value
  if (!profile) {
    errors.form = 'Your sign-in session could not be found. Please sign in again.'
    return
  }

  saving.value = true
  try {
    await users.updateProfile(profile.id, profile.id, {
      contactNumber: form.contactNumber.trim(),
      location: form.location.trim(),
      ...(isFarmer.value
        ? { farmingExperience: form.farmingExperience.trim(), bio: form.bio.trim() }
        : {}),
    })
    toast.success('Your profile is complete.')
    await navigateTo(auth.dashboardPath, { replace: true })
  } catch (cause) {
    errors.form = cause instanceof Error ? cause.message : 'Could not save your profile. Please try again.'
  } finally {
    saving.value = false
  }
}
</script>

<template>
  <div class="signup-screen">
    <AuthNavbar />
    <main class="signup-layout">
      <AuthStory />
      <section class="signup-panel">
        <div class="signup-form">
          <div class="signup-heading">
            <span>One last step</span>
            <h1>Complete your profile.</h1>
            <p>Add your details before continuing to PreOrderAni.</p>
          </div>
          <div v-if="user" class="profile-completion-identity">
            <strong>{{ user.fullName }}</strong>
            <p>{{ user.email }} · {{ isFarmer ? 'Farmer account' : 'Consumer account' }}</p>
          </div>
          <form class="form-stack" novalidate @submit.prevent="submit">
            <AppInput
              v-model="form.contactNumber"
              label="Phone number"
              type="tel"
              autocomplete="tel"
              placeholder="Enter your phone number"
              :error="errors.contactNumber"
            />
            <AppInput
              v-model="form.location"
              label="Location"
              autocomplete="address-level2"
              placeholder="City or municipality"
              :error="errors.location"
            />
            <template v-if="isFarmer">
              <AppInput
                v-model="form.farmingExperience"
                label="Farming experience"
                placeholder="For example, 5 years growing vegetables"
                :error="errors.farmingExperience"
              />
              <AppTextarea
                v-model="form.bio"
                label="About your farm"
                placeholder="Tell consumers about your farm and what you grow"
                :rows="3"
                :error="errors.bio"
              />
            </template>
            <p v-if="errors.form" class="field-error form-level" role="alert">{{ errors.form }}</p>
            <AppButton type="submit" class="full" :loading="saving">
              Save details and continue&nbsp; →
            </AppButton>
          </form>
        </div>
      </section>
    </main>
  </div>
</template>

<style scoped>
.profile-completion-identity {
  display: grid;
  gap: 4px;
  margin-bottom: 18px;
  padding: 13px 15px;
  border: 1px solid #d5e8d9;
  border-radius: 10px;
  background: var(--green-pale);
}

.profile-completion-identity strong {
  color: var(--green-dark);
  font-size: 13px;
}

.profile-completion-identity p {
  margin: 0;
  font-size: 11px;
}
</style>
