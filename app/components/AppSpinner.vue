<template>
  <span class="spinner" :class="[`spinner--${size}`]" :style="{ color }" role="status" aria-label="Loading">
    <span class="spinner__ring" />
  </span>
</template>

<script setup lang="ts">
withDefaults(
  defineProps<{
    size?: 'sm' | 'md' | 'lg'
    color?: string
  }>(),
  {
    size: 'md',
    color: 'var(--ink)',
  },
)
</script>

<style scoped>
.spinner {
  display: inline-grid;
  place-items: center;
}

.spinner--sm {
  width: 16px;
  height: 16px;
}

.spinner--md {
  width: 22px;
  height: 22px;
}

.spinner--lg {
  width: 36px;
  height: 36px;
}

.spinner__ring {
  width: 100%;
  height: 100%;
  border-radius: 50%;
  border: 2px solid color-mix(in srgb, currentColor 22%, transparent);
  border-top-color: currentColor;
  animation: spin 0.7s linear infinite;
}

@keyframes spin {
  to {
    transform: rotate(360deg);
  }
}
</style>
