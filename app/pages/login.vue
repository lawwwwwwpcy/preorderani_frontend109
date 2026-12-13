<script setup lang="ts">
definePageMeta({ layout: 'auth', middleware: ['guest'] })
useHead({ title: 'Log in · PreOrderAni' })

const route = useRoute()
import { authService } from '~/services/authService'
const { store, safeRedirect } = useAuth()
const toast = useToast()

const email = ref(typeof route.query.email === 'string' ? route.query.email : '')
const password = ref('')
const remember = ref(false)
const errors = reactive({ email: '', password: '', form: '' })
const loading = ref(false)
const registeredRole = computed(() => route.query.registeredRole === 'farmer' || route.query.registeredRole === 'consumer'
  ? route.query.registeredRole
  : undefined)
const registeredId = computed(() => typeof route.query.registered === 'string'
  ? formatAccountId(route.query.registered, registeredRole.value)
  : '')

const config = useRuntimeConfig()
const googleError = computed(() => route.query.error === 'google' ? 'Google sign-in did not finish. Please try again.' : '')
const continueWithGoogle = () => {
  window.location.href = authService.googleLoginUrl(config.public.apiBase, 'consumer')
}

const submit = async () => {
  errors.email = email.value.trim() ? '' : 'Please enter your email address.'
  errors.password = password.value ? '' : 'Please enter your password.'
  errors.form = ''
  if (errors.email || errors.password) return
  loading.value = true
  try {
    const user = await store.login(email.value, password.value, remember.value)
    toast.success('You’re signed in.')
    await navigateTo(safeRedirect(route.query.redirect, user.role) ?? store.dashboardPath)
  } catch (e) {
    errors.form = e instanceof Error ? e.message : 'Could not sign you in.'
  } finally {
    loading.value = false
  }
}
</script>

<template>
  <div class="signup-screen">
    <AuthNavbar />
    <main class="signup-layout">
      <AuthStory />
      <section class="signup-panel">
        <div class="signup-form login-form">
          <button type="button" class="signup-back" @click="navigateTo('/')">←&nbsp; Back to home</button>
          <div class="signup-heading">
            <span>Welcome back</span>
            <h1>Log in to your account.</h1>
            <p>Continue managing your harvests and reservations.</p>
          </div>
          <div v-if="registeredId" class="account-created" role="status">
            <span class="account-created-check" aria-hidden="true"><AppIcon name="check" :size="16" /></span>
            <div>
              <strong>Account created</strong>
              <p>Your account ID is <b>{{ registeredId }}</b>. Log in to continue.</p>
            </div>
          </div>
          <button type="button" class="google-button" @click="continueWithGoogle">
            <svg aria-hidden="true" viewBox="0 0 24 24">
              <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92a5.06 5.06 0 0 1-2.21 3.31v2.77h3.57c2.08-1.91 3.28-4.73 3.28-8.09Z" />
              <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.15v2.84A11 11 0 0 0 12 23Z" />
              <path fill="#FBBC05" d="M5.84 14.1a6.6 6.6 0 0 1 0-4.2V7.06H2.15a11 11 0 0 0 0 9.88l3.69-2.84Z" />
              <path fill="#EA4335" d="M12 5.36c1.62 0 3.06.56 4.21 1.64l3.15-3.15A10.55 10.55 0 0 0 12 1a11 11 0 0 0-9.85 6.06l3.69 2.84C6.71 7.29 9.14 5.36 12 5.36Z" />
            </svg>
            Continue with Google
          </button>
          <p v-if="googleError" class="field-error form-level" role="alert">{{ googleError }}</p>
          <div class="signup-divider"><span>or</span></div>
          <form class="form-stack" novalidate @submit.prevent="submit">
            <AppInput v-model="email" label="Email address" type="email" placeholder="you@example.com" autocomplete="email" :error="errors.email" />
            <AppInput v-model="password" label="Password" type="password" placeholder="Enter your password" autocomplete="current-password" :error="errors.password" />
            <div class="form-options">
              <label class="checkbox"><input v-model="remember" type="checkbox" /><span>Remember me</span></label>
              <button type="button" @click="navigateTo('/forgot-password')">Forgot password?</button>
            </div>
            <p v-if="errors.form" class="field-error form-level" role="alert">{{ errors.form }}</p>
            <AppButton type="submit" class="full" :loading="loading">Log in&nbsp; →</AppButton>
            <div class="auth-bottom">New to PreOrderAni? <button type="button" @click="navigateTo('/register')">Create an account</button></div>
          </form>
          <p class="signup-terms">By continuing, you agree to support a more connected local food community.</p>
        </div>
      </section>
    </main>
  </div>
</template>

<style scoped>
.account-created {
  display: flex;
  align-items: flex-start;
  gap: 11px;
  margin-bottom: 18px;
  padding: 13px 15px;
  border: 1px solid #d5e8d9;
  border-radius: 10px;
  background: var(--green-pale);
}

.account-created-check {
  display: grid;
  width: 25px;
  height: 25px;
  flex: none;
  place-items: center;
  border-radius: 50%;
  background: #d8f3dc;
  color: var(--green);
}

.account-created > div {
  display: grid;
  gap: 3px;
}

.account-created strong {
  color: var(--green-dark);
  font-size: 13px;
}

.account-created p {
  margin: 0;
  font-size: 11px;
  line-height: 1.5;
}

.account-created b {
  display: inline-block;
  padding: 1px 5px;
  border-radius: 4px;
  background: rgba(255, 255, 255, .8);
  color: var(--green-dark);
  font-size: 10px;
  letter-spacing: .025em;
}
</style>
