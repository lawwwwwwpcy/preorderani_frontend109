<script setup lang="ts">
type Option = string | { label: string; value: string }
defineProps<{ label: string; modelValue?: string; options: Option[]; error?: string; hint?: string; disabled?: boolean }>()
defineEmits<{ (e: "update:modelValue", v: string): void }>()
const val = (o: Option) => (typeof o === "string" ? o : o.value)
const text = (o: Option) => (typeof o === "string" ? o : o.label)
</script>

<template>
  <label class="field">
    <span class="field-label">{{ label }}</span>
    <select class="input" :value="modelValue" :disabled="disabled"
      @change="$emit('update:modelValue', ($event.target as HTMLSelectElement).value)">
      <option v-for="o in options" :key="val(o)" :value="val(o)">{{ text(o) }}</option>
    </select>
    <span v-if="error" class="field-error">{{ error }}</span>
    <span v-if="hint" class="field-hint">{{ hint }}</span>
  </label>
</template>
