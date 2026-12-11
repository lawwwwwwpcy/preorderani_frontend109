<script setup lang="ts">
/** Click-outside / Escape aware popover. The trigger slot receives { open, toggle }. */
const open = defineModel<boolean>("open", { default: false })
const root = ref<HTMLElement | null>(null)
const toggle = () => { open.value = !open.value }
const onDoc = (e: MouseEvent) => { if (open.value && root.value && !root.value.contains(e.target as Node)) open.value = false }
const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") open.value = false }
onMounted(() => { document.addEventListener("mousedown", onDoc); document.addEventListener("keydown", onKey) })
onBeforeUnmount(() => { document.removeEventListener("mousedown", onDoc); document.removeEventListener("keydown", onKey) })
</script>

<template>
  <div ref="root">
    <slot name="trigger" :open="open" :toggle="toggle" />
    <slot v-if="open" />
  </div>
</template>
