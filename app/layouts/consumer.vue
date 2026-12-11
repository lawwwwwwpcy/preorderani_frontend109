<script setup lang="ts">
const mobile = ref(false)
const route = useRoute()
watch(() => route.fullPath, () => { mobile.value = false })
</script>

<template>
  <div class="app-shell">
    <ConsumerSidebar :open="mobile" @close="mobile = false" />
    <div v-if="mobile" class="side-scrim" @click="mobile = false" />
    <div class="app-main">
      <DashboardHeader @menu="mobile = true" />
      <main class="page-content"><slot /></main>
    </div>
  </div>
</template>
