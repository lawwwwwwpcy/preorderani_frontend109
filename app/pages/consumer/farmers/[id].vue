<script setup lang="ts">
definePageMeta({ layout: 'consumer', middleware: ['consumer'] })
useHead({ title: 'Farmer portfolio · PreOrderAni' })
const route = useRoute()
</script>

<template>
  <FarmerPortfolio :farmer-id="String(route.params.id)" area="consumer" />
</template>
