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
    <div class="key key--ghost" />
    <button type="button" class="key" :disabled="disabled" @click="$emit('digit', '0')">0</button>
    <button type="button" class="key key--back" :disabled="disabled" @click="$emit('backspace')">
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
  gap: 12px;
}

.key {
  height: 64px;
  border: 0;
  border-radius: 999px;
  background: var(--surface);
  color: var(--ink);
  font-size: 24px;
  font-weight: 600;
  cursor: pointer;
}

.key:active:not(:disabled) {
  background: var(--border);
}

.key:disabled {
  opacity: 0.5;
  cursor: default;
}

.key--ghost {
  visibility: hidden;
}

.key--back {
  font-size: 20px;
}
</style>
