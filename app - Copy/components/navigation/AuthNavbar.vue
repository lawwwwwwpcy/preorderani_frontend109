<template>
  <header class="signup-nav">
    <button type="button" class="signup-logo" aria-label="PreOrderAni home" @click="navigateTo('/')"><AppLogo compact /></button>
    <nav>
    </nav>
    <div class="signup-nav-actions">
      <AppButton variant="secondary" @click="navigateTo('/login')">Log in</AppButton>
      <AppButton @click="navigateTo('/register')">Get started&nbsp; →</AppButton>
    </div>
  </header>
</template>
