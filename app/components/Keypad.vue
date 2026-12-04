<template>
  <div class="keypad">
    <button
      v-for="digit in digits"
      :key="digit"
      type="button"
      class="key"
      :disabled="disabled"
      @click="$emit('digit', digit)"
    >
      {{ digit }}
    </button>
    <div class="key key--ghost" aria-hidden="true" />
    <button type="button" class="key" :disabled="disabled" @click="$emit('digit', '0')">0</button>
    <button
      type="button"
      class="key key--back"
      :disabled="disabled"
      aria-label="Delete"
      @click="$emit('backspace')"
    >
      ⌫
    </button>
  </div>
</template>

<script setup lang="ts">
defineProps<{ disabled?: boolean }>()
defineEmits<{ digit: [string]; backspace: [] }>()
const digits = ['1', '2', '3', '4', '5', '6', '7', '8', '9']
</script>

<style scoped>
.keypad {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 14px 18px;
  max-width: 320px;
  margin: 0 auto;
  width: 100%;
}

.key {
  height: 68px;
  border: 0;
  border-radius: 50%;
  aspect-ratio: 1;
  width: 100%;
  max-width: 72px;
  justify-self: center;
  background: var(--surface);
  color: var(--ink);
  font-size: 26px;
  font-weight: 600;
  letter-spacing: -0.02em;
  cursor: pointer;
  box-shadow:
    0 1px 0 rgba(11, 11, 12, 0.04),
    0 8px 20px rgba(11, 11, 12, 0.04);
  transition:
    transform 0.12s ease,
    background 0.12s ease,
    box-shadow 0.12s ease;
}

.key:active:not(:disabled) {
  transform: scale(0.96);
  background: #ececef;
  box-shadow: none;
}

.key:disabled {
  opacity: 0.45;
  cursor: default;
}

.key--ghost {
  visibility: hidden;
  pointer-events: none;
  box-shadow: none;
}

.key--back {
  font-size: 20px;
  color: var(--ink-soft);
}
</style>
