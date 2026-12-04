<template>
  <div class="dots" :class="{ 'dots--error': error, 'dots--busy': busy }">
    <span
      v-for="i in 4"
      :key="i"
      class="dot"
      :class="{ 'dot--filled': i <= filled, 'dot--pulse': busy && i === Math.min(filled + 1, 4) }"
    />
  </div>
</template>

<script setup lang="ts">
defineProps<{ filled: number; error?: boolean; busy?: boolean }>()
</script>

<style scoped>
.dots {
  display: flex;
  justify-content: center;
  gap: 18px;
}

.dot {
  width: 14px;
  height: 14px;
  border-radius: 50%;
  border: 2px solid var(--ink-faint);
  background: transparent;
  transition:
    background 0.15s ease,
    border-color 0.15s ease,
    transform 0.15s ease;
}

.dot--filled {
  background: var(--ink);
  border-color: var(--ink);
  transform: scale(1.05);
}

.dots--error .dot {
  border-color: var(--danger);
  animation: shake 0.35s ease;
}

.dots--error .dot--filled {
  background: var(--danger);
}

.dot--pulse {
  animation: pulse 0.8s ease infinite;
}

@keyframes shake {
  0%,
  100% {
    transform: translateX(0);
  }
  25% {
    transform: translateX(-3px);
  }
  75% {
    transform: translateX(3px);
  }
}

@keyframes pulse {
  0%,
  100% {
    opacity: 1;
  }
  50% {
    opacity: 0.35;
  }
}
</style>
