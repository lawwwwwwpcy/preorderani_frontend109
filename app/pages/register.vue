<script setup lang="ts">
import type { Role } from '~/types/user'
import { authService } from '~/services/authService'

definePageMeta({ layout: 'auth', middleware: ['guest'] })
useHead({ title: 'Create account · PreOrderAni' })

const route = useRoute()
const { store } = useAuth()
const toast = useToast()

const fullName = ref('')
const email = ref('')
const password = ref('')
const role = ref<Role>(route.query.role === 'farmer' ? 'farmer' : 'consumer')
const errors = reactive({ fullName: '', email: '', password: '', form: '' })
const loading = ref(false)
const googleNotice = ref('')
const emailFormVisible = ref(false)

const config = useRuntimeConfig()
const continueWithGoogle = () => {
  window.location.href = authService.googleLoginUrl(config.public.apiBase, role.value)
}

const validate = () => {
  errors.fullName = fullName.value.trim() ? '' : 'Please enter your full name.'
  errors.email = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.value.trim()) ? '' : 'Please enter a valid email address.'
  errors.password = password.value.length >= 8 ? '' : 'Use at least 8 characters.'
  errors.form = ''
  return !errors.fullName && !errors.email && !errors.password
}

const submit = async () => {
  if (!validate()) return
  loading.value = true
  try {
    const user = await store.register({ fullName: fullName.value, email: email.value, password: password.value, role: role.value })
    toast.success(`Your ${user.role} account was created successfully.`)
    await navigateTo({ path: '/login', query: { registered: user.accountId, registeredRole: user.role, email: user.email } })
  } catch (e) {
    errors.form = e instanceof Error ? e.message : 'Could not create your account.'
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
        <div class="signup-form">
          <button type="button" class="signup-back" @click="navigateTo('/')">←&nbsp; Back to home</button>
          <div class="signup-heading">
            <span>Start growing with us</span>
            <h1>Let’s get you started.</h1>
            <p>Create your account and connect with your local harvest.</p>
          </div>
          <AppSelect v-model="role" label="I am a" :options="[{ label: 'Consumer', value: 'consumer' }, { label: 'Farmer', value: 'farmer' }]" />
          <button type="button" class="google-button" @click="continueWithGoogle">
            <svg aria-hidden="true" viewBox="0 0 24 24">
              <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92a5.06 5.06 0 0 1-2.21 3.31v2.77h3.57c2.08-1.91 3.28-4.73 3.28-8.09Z" />
              <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.15v2.84A11 11 0 0 0 12 23Z" />
              <path fill="#FBBC05" d="M5.84 14.1a6.6 6.6 0 0 1 0-4.2V7.06H2.15a11 11 0 0 0 0 9.88l3.69-2.84Z" />
              <path fill="#EA4335" d="M12 5.36c1.62 0 3.06.56 4.21 1.64l3.15-3.15A10.55 10.55 0 0 0 12 1a11 11 0 0 0-9.85 6.06l3.69 2.84C6.71 7.29 9.14 5.36 12 5.36Z" />
            </svg>
            Continue with Google
          </button>
          <p v-if="googleNotice" class="google-notice" role="status">{{ googleNotice }}</p>
          <div class="signup-divider"><span>or</span></div>
          <button
            type="button"
            class="email-signup-toggle"
            :aria-expanded="emailFormVisible"
            aria-controls="email-signup-form"
            @click="emailFormVisible = !emailFormVisible"
          >
            {{ emailFormVisible ? 'Hide email signup' : 'Sign up with email' }}
          </button>
          <form v-if="emailFormVisible" id="email-signup-form" class="form-stack email-signup-form" novalidate @submit.prevent="submit">
            <AppInput v-model="fullName" label="Full name" placeholder="Enter your full name" autocomplete="name" :error="errors.fullName" />
            <AppInput v-model="email" label="Email address" type="email" placeholder="you@example.com" autocomplete="email" :error="errors.email" />
            <AppInput v-model="password" label="Password" type="password" placeholder="Create a password" autocomplete="new-password" :error="errors.password" />
            <p v-if="errors.form" class="field-error form-level" role="alert">{{ errors.form }}</p>
            <AppButton type="submit" class="full" :loading="loading">Create your account <span aria-hidden="true">→</span></AppButton>
            <div class="auth-bottom">Already have an account? <button type="button" @click="navigateTo('/login')">Log in</button></div>
          </form>
          <p class="signup-terms">By continuing, you agree to support a more connected local food community.</p>
        </div>
      </section>
    </main>
  </div>
</template>

<style scoped>
.google-button {
  display: flex;
  width: 100%;
  min-height: 49px;
  align-items: center;
  justify-content: center;
  gap: 10px;
  border: 1px solid #cad7cf;
  border-radius: 10px;
  background: white;
  color: var(--green-dark);
  font-size: 13px;
  font-weight: 700;
  cursor: pointer;
  transition: background .2s ease, border-color .2s ease;
}

.google-button:hover {
  border-color: #a9c5b4;
  background: var(--green-pale);
}

.google-button:focus-visible {
  outline: 2px solid var(--green);
  outline-offset: 2px;
}

.google-button svg {
  width: 19px;
  height: 19px;
}

.email-signup-toggle {
  display: flex;
  width: 100%;
  min-height: 46px;
  align-items: center;
  justify-content: center;
  border: 1px solid #cad7cf;
  border-radius: 10px;
  background: white;
  color: var(--green-dark);
  font-size: 13px;
  font-weight: 700;
  cursor: pointer;
  transition: background .2s ease, border-color .2s ease;
}

.email-signup-toggle:hover {
  border-color: #a9c5b4;
  background: var(--green-pale);
}

.email-signup-toggle:focus-visible {
  outline: 2px solid var(--green);
  outline-offset: 2px;
}

.email-signup-form {
  margin-top: 20px;
}

.signup-divider {
  display: flex;
  align-items: center;
  gap: 13px;
  margin: 18px 0;
  color: var(--muted);
  font-size: 10px;
}

.signup-divider::before,
.signup-divider::after {
  height: 1px;
  flex: 1;
  background: var(--line);
  content: "";
}

.google-notice {
  margin: 10px 0 0;
  padding: 10px 12px;
  border: 1px solid #d6e5f3;
  border-radius: 9px;
  background: var(--blue-pale);
  color: #355b80;
  font-size: 11px;
  line-height: 1.5;
}

</style>
