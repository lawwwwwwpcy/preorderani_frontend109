<script setup lang="ts">
definePageMeta({ layout: 'consumer', middleware: ['consumer'] })
useHead({ title: 'Harvest details · PreOrderAni' })
const route = useRoute()
</script>

<template>
  <HarvestDetails :harvest-id="String(route.params.id)" area="consumer" />
</template>
