<script setup lang="ts">
definePageMeta({ layout: 'auth', middleware: ['guest'] })
useHead({ title: 'Reset your password · PreOrderAni' })

const email = ref('')
const error = ref('')
const notice = ref('')

const requestReset = () => {
  error.value = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.value.trim()) ? '' : 'Enter a valid email address.'
  notice.value = ''
  if (error.value) return
  notice.value = 'No reset email was sent. The backend does not currently support password resets; contact the service administrator.'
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
            <p>Enter your account email to get help accessing your account.</p>
          </div>
          <form class="form-stack" novalidate @submit.prevent="requestReset">
            <AppInput v-model="email" label="Email address" type="email" autocomplete="email" placeholder="you@example.com" :error="error" />
            <p v-if="notice" class="reset-notice" role="status">{{ notice }}</p>
            <AppButton type="submit" class="full">Request reset link&nbsp; →</AppButton>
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
