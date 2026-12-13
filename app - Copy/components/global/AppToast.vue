<script setup lang="ts">
const { toast, hide } = useToast()
</script>

<template>
  <div v-if="toast" :key="toast.id" :class="['toast', toast.type === 'error' && 'toast-error']" role="status" aria-live="polite">
    <span class="toast-icon"><AppIcon :name="toast.type === 'error' ? 'close' : 'check'" :size="18" /></span>
    <div>
      <strong>{{ toast.type === "error" ? "Something went wrong" : "Success" }}</strong>
      <span>{{ toast.message }}</span>
    </div>
    <AppButton variant="ghost" icon="close" @click="hide"><span class="sr-only">Close</span></AppButton>
  </div>
</template>
