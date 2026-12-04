<template>
  <div v-show="mounted" class="root" :class="{ 'root--open': open }" :aria-hidden="!open">
    <button
      type="button"
      class="backdrop"
      :tabindex="open ? 0 : -1"
      aria-label="Close menu"
      @click="$emit('close')"
    />
    <aside class="panel" role="dialog" aria-modal="true">
      <slot />
    </aside>
  </div>
</template>

<script setup lang="ts">
const props = defineProps<{ open: boolean }>()
defineEmits<{ close: [] }>()

const mounted = ref(props.open)

watch(
  () => props.open,
  (value) => {
    if (value) {
      mounted.value = true
      return
    }
    if (!import.meta.client) {
      mounted.value = false
      return
    }
    setTimeout(() => {
      if (!props.open) mounted.value = false
    }, 240)
  },
)
</script>

<style scoped>
.root {
  position: absolute;
  inset: 0;
  z-index: 50;
  overflow: hidden;
  pointer-events: none;
}

.root--open {
  pointer-events: auto;
}

.backdrop {
  position: absolute;
  inset: 0;
  border: 0;
  padding: 0;
  margin: 0;
  background: var(--overlay);
  opacity: 0;
  transition: opacity 0.2s ease;
  cursor: pointer;
}

.root--open .backdrop {
  opacity: 0.55;
}

.panel {
  position: absolute;
  top: 0;
  right: 0;
  bottom: 0;
  width: min(86%, 420px);
  background: var(--surface);
  box-shadow: -8px 0 24px rgba(11, 11, 12, 0.18);
  transform: translateX(100%);
  transition: transform 0.24s cubic-bezier(0.22, 1, 0.36, 1);
  display: flex;
  flex-direction: column;
  overflow: hidden;
}

.root--open .panel {
  transform: translateX(0);
}
</style>
