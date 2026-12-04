<template>
  <button class="btn" type="button" :disabled="disabled || loading" @click="$emit('click')">
    <template v-if="loading">
      <AppSpinner size="sm" color="var(--on-brand)" />
      <span>{{ loadingLabel }}</span>
    </template>
    <slot v-else />
  </button>
</template>

<script setup lang="ts">
withDefaults(
  defineProps<{
    disabled?: boolean
    loading?: boolean
    loadingLabel?: string
  }>(),
  { loadingLabel: 'Please wait…' },
)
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
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 10px;
  transition:
    background 0.15s ease,
    transform 0.12s ease;
}

.btn:active:not(:disabled) {
  background: var(--brand-pressed);
  transform: scale(0.99);
}

.btn:disabled {
  opacity: 0.6;
  cursor: default;
}
</style>
