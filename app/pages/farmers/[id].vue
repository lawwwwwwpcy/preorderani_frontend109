<script setup lang="ts">
definePageMeta({ layout: 'default' })
useHead({ title: 'Farmer portfolio · PreOrderAni' })
const route = useRoute()
</script>

<template>
  <div>
    <PublicNavbar />
    <main class="page-content"><FarmerPortfolio :farmer-id="String(route.params.id)" area="public" /></main>
    <PublicFooter />
  </div>
</template>
