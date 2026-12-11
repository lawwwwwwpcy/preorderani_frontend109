<script setup lang="ts">
const props = defineProps<{ open: boolean }>()
const emit = defineEmits<{ (e: "close"): void }>()
const onKey = (e: KeyboardEvent) => { if (e.key === "Escape" && props.open) emit("close") }
onMounted(() => document.addEventListener("keydown", onKey))
onBeforeUnmount(() => document.removeEventListener("keydown", onKey))
</script>

<template>
  <Teleport to="body">
    <div v-if="open" class="modal-backdrop" role="presentation" @mousedown="emit('close')">
      <div class="modal" role="dialog" aria-modal="true" @mousedown.stop>
        <slot />
      </div>
    </div>
  </Teleport>
</template>
