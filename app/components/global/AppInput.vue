<script setup lang="ts">
import { useId } from "vue"

const props = withDefaults(defineProps<{
  label: string
  modelValue?: string | number
  type?: string
  placeholder?: string
  error?: string
  hint?: string
  autocomplete?: string
  disabled?: boolean
  min?: number | string
  max?: number | string
  step?: number | string
}>(), { type: "text", modelValue: "" })
const emit = defineEmits<{ (e: "update:modelValue", v: string): void }>()
const inputId = useId()
const showPassword = ref(false)
</script>

<template>
  <div class="field">
    <label class="field-label" :for="inputId">{{ props.label }}</label>
    <slot v-if="$slots.default" />
    <div v-else-if="props.type === 'password'" class="password-input-wrap">
      <input
        :id="inputId"
        :class="props.error ? 'input input-error' : 'input'"
        :type="showPassword ? 'text' : 'password'" :placeholder="props.placeholder" :value="props.modelValue"
        :autocomplete="props.autocomplete" :disabled="props.disabled"
        @input="emit('update:modelValue', ($event.target as HTMLInputElement).value)"
      />
      <button
        type="button" class="password-toggle" :disabled="props.disabled"
        :aria-label="showPassword ? 'Hide password' : 'Show password'" :aria-pressed="showPassword"
        @click="showPassword = !showPassword"
      >
        <AppIcon :name="showPassword ? 'eye-off' : 'eye'" :size="18" />
      </button>
    </div>
    <input
      v-else
      :id="inputId"
      :class="props.error ? 'input input-error' : 'input'"
      :type="props.type" :placeholder="props.placeholder" :value="props.modelValue" :autocomplete="props.autocomplete"
      :disabled="props.disabled" :min="props.min" :max="props.max" :step="props.step"
      @input="emit('update:modelValue', ($event.target as HTMLInputElement).value)"
    />
    <span v-if="props.error" class="field-error">{{ props.error }}</span>
    <span v-if="props.hint" class="field-hint">{{ props.hint }}</span>
  </div>
</template>
