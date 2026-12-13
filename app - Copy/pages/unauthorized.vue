<script setup lang="ts">
definePageMeta({ layout: 'default' })
useHead({ title: 'Not allowed · PreOrderAni' })
const { store } = useAuth()
</script>

<template>
  <div>
    <PublicNavbar />
    <main class="section" style="max-width:640px;margin:auto">
      <AppEmptyState icon="close" title="You don’t have access to this page"
        text="This area belongs to a different account type. Consumers and farmers each have their own portal.">
        <AppButton v-if="store.isAuthenticated" @click="navigateTo(store.dashboardPath)">Go to my dashboard</AppButton>
        <AppButton v-else @click="navigateTo('/login')">Log in</AppButton>
      </AppEmptyState>
    </main>
    <PublicFooter />
  </div>
</template>
