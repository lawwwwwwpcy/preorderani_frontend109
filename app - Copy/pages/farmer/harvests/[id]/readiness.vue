<script setup lang="ts">
definePageMeta({ layout: 'farmer', middleware: ['farmer'] })
useHead({ title: 'Harvest readiness · PreOrderAni' })
const route = useRoute()
</script>

<template>
  <HarvestReadiness :harvest-id="String(route.params.id)" />
</template>
