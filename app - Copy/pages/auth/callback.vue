<script setup lang="ts">
import type { PublicUser } from '~/types/user'

// The backend sends the user here after Google login, with the token in the URL hash.
definePageMeta({ layout: 'auth' })
useHead({ title: 'Signing you in · PreOrderAni' })

const { store } = useAuth()
const toast = useToast()
const failed = ref('')

const needsProfileCompletion = (user: PublicUser) =>
  !user.contactNumber?.trim() ||
  !user.location?.trim() ||
  (user.role === 'farmer' && (!user.farmingExperience?.trim() || !user.bio?.trim()))

onMounted(async () => {
  const token = new URLSearchParams(window.location.hash.slice(1)).get('token')
  // Remove the token from the address bar and browser history right away.
  window.history.replaceState(null, '', window.location.pathname)
  if (!token) {
    failed.value = 'No sign-in token was received.'
    return
  }
  try {
    const user = await store.loginWithGoogleToken(token)
    if (needsProfileCompletion(user)) {
      await navigateTo('/auth/complete-profile', { replace: true })
      return
    }
    toast.success('You’re signed in with Google.')
    await navigateTo(store.dashboardPath, { replace: true })
  } catch (e) {
    failed.value = e instanceof Error ? e.message : 'Could not finish signing you in.'
  }
})
</script>

<template>
  <main class="signup-layout" style="min-height: 60vh; display: grid; place-items: center; text-align: center">
    <div v-if="!failed">
      <AppLoading />
      <p>Signing you in with Google…</p>
    </div>
    <div v-else>
      <p class="field-error form-level" role="alert">{{ failed }}</p>
      <AppButton @click="navigateTo('/login')">Back to log in</AppButton>
    </div>
  </main>
</template>
