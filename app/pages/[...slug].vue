<script setup lang="ts">
definePageMeta({ layout: 'default' })
useHead({ title: 'Page not found · PreOrderAni' })
</script>

<template>
  <div>
    <PublicNavbar />
    <main class="section" style="max-width:640px;margin:auto">
      <AppEmptyState icon="search" title="Page not found" text="The page you’re looking for doesn’t exist or may have moved.">
        <AppButton @click="navigateTo('/')">Back to home</AppButton>
      </AppEmptyState>
    </main>
    <PublicFooter />
  </div>
</template>
