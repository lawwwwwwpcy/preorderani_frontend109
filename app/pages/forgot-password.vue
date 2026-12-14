<script setup lang="ts">
definePageMeta({ layout: 'auth', middleware: ['guest'] })
useHead({ title: 'Reset your password · PreOrderAni' })

import { authService } from '~/services/authService'

const email = ref('')
const error = ref('')
const notice = ref('')

const sending = ref(false)

const requestReset = async () => {
  error.value = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.value.trim()) ? '' : 'Enter a valid email address.'
  notice.value = ''
  if (error.value) return
  sending.value = true
  try {
    notice.value = await authService.requestPasswordReset(email.value)
  } catch (e) {
    error.value = e instanceof Error ? e.message : 'Could not send the reset link. Please try again.'
  } finally {
    sending.value = false
  }
}
</script>

<template>
  <div class="signup-screen">
    <AuthNavbar />
    <main class="signup-layout">
      <AuthStory />
      <section class="signup-panel">
        <div class="signup-form reset-form">
          <button type="button" class="signup-back" @click="navigateTo('/login')">←&nbsp; Back to login</button>
          <div class="signup-heading">
            <span>Account recovery</span>
            <h1>Reset your password.</h1>
            <p>Enter your account email and we’ll send you a link to choose a new password.</p>
          </div>
          <form class="form-stack" novalidate @submit.prevent="requestReset">
            <AppInput v-model="email" label="Email address" type="email" autocomplete="email" placeholder="you@example.com" :error="error" />
            <p v-if="notice" class="reset-notice" role="status">{{ notice }}</p>
            <AppButton type="submit" class="full" :disabled="sending">{{ sending ? 'Sending…' : 'Send reset link' }}&nbsp; →</AppButton>
            <div class="auth-bottom">Remember your password? <button type="button" @click="navigateTo('/login')">Log in</button></div>
          </form>
        </div>
      </section>
    </main>
  </div>
</template>

<style scoped>
.reset-form .signup-back {
  margin-bottom: 62px;
}

.reset-notice {
  margin: 0;
  padding: 12px 14px;
  border: 1px solid #e8d9ad;
  border-radius: 9px;
  background: #fffaf0;
  color: #765b20;
  font-size: 12px;
  line-height: 1.55;
}

@media (max-width: 850px) {
  .reset-form .signup-back {
    margin-bottom: 35px;
  }
}
</style>
