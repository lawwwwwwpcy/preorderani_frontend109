<script setup lang="ts">
definePageMeta({ layout: 'default' })
useHead({ title: 'Upcoming harvests · PreOrderAni' })
</script>

<template>
  <div>
    <PublicNavbar />
    <main class="page-content"><HarvestMarketplace area="public" /></main>
    <PublicFooter />
  </div>
</template>
