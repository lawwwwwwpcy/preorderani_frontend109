<script setup lang="ts">
defineProps<{ label: string; modelValue?: string; placeholder?: string; error?: string; hint?: string; rows?: number }>()
defineEmits<{ (e: "update:modelValue", v: string): void }>()
</script>

<template>
  <label class="field">
    <span class="field-label">{{ label }}</span>
    <textarea :class="['input', 'textarea', error && 'input-error']" :rows="rows ?? 4" :placeholder="placeholder" :value="modelValue"
      @input="$emit('update:modelValue', ($event.target as HTMLTextAreaElement).value)" />
    <span v-if="error" class="field-error">{{ error }}</span>
    <span v-if="hint" class="field-hint">{{ hint }}</span>
  </label>
</template>
