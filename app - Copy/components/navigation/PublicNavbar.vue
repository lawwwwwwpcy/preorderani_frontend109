<script setup lang="ts">
import { useAuthStore } from '~/stores/auth.store'
const auth = useAuthStore()
</script>

<template>
  <header class="public-nav">
    <NuxtLink to="/" aria-label="PreOrderAni home"><AppLogo /></NuxtLink>
    <nav>
      <button type="button" @click="navigateTo('/#how')">How it works</button>
      <button type="button" @click="navigateTo('/marketplace')">Browse harvests</button>
      <button type="button" @click="navigateTo('/#about')">About us</button>
    </nav>
    <div class="nav-actions">
      <template v-if="auth.isAuthenticated">
        <AppButton @click="navigateTo(auth.dashboardPath)">Go to dashboard</AppButton>
      </template>
      <template v-else>
        <AppButton variant="ghost" @click="navigateTo('/login')">Log in</AppButton>
        <AppButton @click="navigateTo('/register')">Create account</AppButton>
      </template>
    </div>
  </header>
</template>
