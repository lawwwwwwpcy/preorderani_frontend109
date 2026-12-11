<script setup lang="ts">
withDefaults(defineProps<{
  variant?: "primary" | "secondary" | "ghost" | "danger" | "light"
  icon?: string
  type?: "button" | "submit"
  disabled?: boolean
  loading?: boolean
}>(), { variant: "primary", type: "button", disabled: false, loading: false })
</script>

<template>
  <button :type="type" :disabled="disabled || loading" :class="['btn', `btn-${variant}`]">
    <AppIcon v-if="icon" :name="icon" :size="18" />
    <span><slot /></span>
  </button>
</template>
