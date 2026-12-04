<template>
  <div class="dots" :class="{ 'dots--error': error }">
    <span v-for="i in 4" :key="i" class="dot" :class="{ 'dot--filled': i <= filled }" />
  </div>
</template>

<script setup lang="ts">
defineProps<{ filled: number; error?: boolean }>()
</script>

<style scoped>
.dots {
  display: flex;
  justify-content: center;
  gap: 14px;
}

.dot {
  width: 14px;
  height: 14px;
  border-radius: 50%;
  border: 2px solid var(--ink-faint);
  background: transparent;
  transition: background 0.12s ease, border-color 0.12s ease;
}

.dot--filled {
  background: var(--ink);
  border-color: var(--ink);
}

.dots--error .dot {
  border-color: var(--danger);
}

.dots--error .dot--filled {
  background: var(--danger);
}
</style>
