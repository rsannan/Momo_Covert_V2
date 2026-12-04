<template>
  <button class="btn" type="button" :disabled="disabled || loading" @click="$emit('click')">
    <span v-if="loading">Please wait…</span>
    <span v-else><slot /></span>
  </button>
</template>

<script setup lang="ts">
defineProps<{ disabled?: boolean; loading?: boolean }>()
defineEmits<{ click: [] }>()
</script>

<style scoped>
.btn {
  width: 100%;
  height: 52px;
  border: 0;
  border-radius: var(--radius-md);
  background: var(--brand);
  color: var(--on-brand);
  font-weight: 700;
  font-size: 16px;
  cursor: pointer;
}

.btn:active:not(:disabled) {
  background: var(--brand-pressed);
}

.btn:disabled {
  opacity: 0.55;
  cursor: default;
}
</style>
