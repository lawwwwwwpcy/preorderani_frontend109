<script setup lang="ts">
import { authService } from '~/services/authService'

definePageMeta({ layout: 'auth', middleware: ['guest'] })
useHead({ title: 'Choose a new password · PreOrderAni' })

const route = useRoute()
const toast = useToast()
const token = ref('')
const password = ref('')
const confirm = ref('')
const errors = reactive({ password: '', confirm: '', form: '' })
const saving = ref(false)

onMounted(() => {
  token.value = typeof route.query.token === 'string' ? route.query.token : ''
  // Take the token out of the address bar and browser history.
  if (token.value) window.history.replaceState(null, '', window.location.pathname)
})

const validate = () => {
  errors.password = password.value.length >= 8 ? '' : 'Use at least 8 characters.'
  errors.confirm = password.value === confirm.value ? '' : 'The passwords do not match.'
  errors.form = ''
  return !errors.password && !errors.confirm
}

const submit = async () => {
  if (!validate()) return
  saving.value = true
  try {
    await authService.resetPassword(token.value, password.value)
    toast.success('Password updated. Please log in with your new password.')
    await navigateTo('/login', { replace: true })
  } catch (e) {
    errors.form = e instanceof Error ? e.message : 'Could not reset your password.'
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
            <span>Account recovery</span>
            <h1>Choose a new password.</h1>
            <p>Pick a password you haven’t used before. The link works once.</p>
          </div>
          <div v-if="!token" class="form-stack">
            <p class="field-error form-level" role="alert">This reset link is missing or incomplete. Request a new one.</p>
            <AppButton class="full" @click="navigateTo('/forgot-password')">Request a new link&nbsp; →</AppButton>
          </div>
          <form v-else class="form-stack" novalidate @submit.prevent="submit">
            <AppInput v-model="password" label="New password" type="password" autocomplete="new-password" placeholder="At least 8 characters" :error="errors.password" />
            <AppInput v-model="confirm" label="Confirm new password" type="password" autocomplete="new-password" placeholder="Repeat the password" :error="errors.confirm" />
            <p v-if="errors.form" class="field-error form-level" role="alert">{{ errors.form }}</p>
            <AppButton type="submit" class="full" :disabled="saving">{{ saving ? 'Saving…' : 'Reset password' }}&nbsp; →</AppButton>
            <div class="auth-bottom">Remembered it? <button type="button" @click="navigateTo('/login')">Log in</button></div>
          </form>
        </div>
      </section>
    </main>
  </div>
</template>
