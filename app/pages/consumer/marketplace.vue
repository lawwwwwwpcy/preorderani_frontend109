<script setup lang="ts">
definePageMeta({ layout: 'consumer', middleware: ['consumer'] })
useHead({ title: 'Browse harvests · PreOrderAni' })
</script>

<template>
  <HarvestMarketplace area="consumer" />
</template>
