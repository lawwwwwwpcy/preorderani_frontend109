<script setup lang="ts">
withDefaults(defineProps<{
  open: boolean
  title: string
  body: string
  confirmLabel: string
  cancelLabel?: string
  danger?: boolean
  loading?: boolean
}>(), { cancelLabel: "Keep current status" })
defineEmits<{ (e: "confirm"): void; (e: "close"): void }>()
</script>

<template>
  <AppModal :open="open" @close="$emit('close')">
    <div class="modal-icon"><AppIcon :name="danger ? 'close' : 'check'" :size="24" /></div>
    <div class="modal-title">{{ title }}</div>
    <p>{{ body }}</p>
    <div class="modal-actions">
      <AppButton variant="secondary" :disabled="loading" @click="$emit('close')">{{ cancelLabel }}</AppButton>
      <AppButton :variant="danger ? 'danger' : 'primary'" :loading="loading" @click="$emit('confirm')">{{ confirmLabel }}</AppButton>
    </div>
  </AppModal>
</template>
