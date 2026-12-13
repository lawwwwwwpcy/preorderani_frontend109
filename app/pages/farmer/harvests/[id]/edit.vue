<script setup lang="ts">
definePageMeta({ layout: 'farmer', middleware: ['farmer'] })
useHead({ title: 'Edit harvest · PreOrderAni' })
const route = useRoute()
</script>

<template>
  <HarvestForm :key="String(route.params.id)" :harvest-id="String(route.params.id)" />
</template>
