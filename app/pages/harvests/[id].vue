<script setup lang="ts">
definePageMeta({ layout: 'default' })
useHead({ title: 'Harvest details · PreOrderAni' })
const route = useRoute()
</script>

<template>
  <div>
    <PublicNavbar />
    <main class="page-content"><HarvestDetails :harvest-id="String(route.params.id)" area="public" /></main>
    <PublicFooter />
  </div>
</template>
