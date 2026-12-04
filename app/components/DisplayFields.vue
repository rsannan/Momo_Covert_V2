<template>
  <div>
    <div class="tabs">
      <button type="button" :class="{ active: kind === 'flat' }" @click="$emit('update:kind', 'flat')">
        Fixed amount
      </button>
      <button
        type="button"
        :class="{ active: kind === 'percent' }"
        @click="$emit('update:kind', 'percent')"
      >
        % of balance
      </button>
    </div>
    <label v-if="kind === 'flat'" class="field">
      <span>Amount to show (GHS)</span>
      <input
        :value="flatAmount"
        inputmode="decimal"
        placeholder="24.50"
        @input="$emit('update:flatAmount', ($event.target as HTMLInputElement).value)"
      />
    </label>
    <label v-else class="field">
      <span>Percent of balance</span>
      <input
        :value="percentAmount"
        inputmode="numeric"
        maxlength="3"
        placeholder="10"
        @input="$emit('update:percentAmount', ($event.target as HTMLInputElement).value)"
      />
    </label>
    <p class="hint">Preview: {{ preview }}</p>
  </div>
</template>

<script setup lang="ts">
defineProps<{
  kind: 'flat' | 'percent'
  flatAmount: string
  percentAmount: string
  preview: string
}>()

defineEmits<{
  'update:kind': ['flat' | 'percent']
  'update:flatAmount': [string]
  'update:percentAmount': [string]
}>()
</script>

<style scoped>
.tabs {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 8px;
  margin-bottom: 12px;
}

.tabs button {
  height: 40px;
  border: 1px solid var(--border);
  border-radius: var(--radius-sm);
  background: var(--surface);
  font-weight: 600;
  cursor: pointer;
}

.tabs button.active {
  background: var(--ink);
  color: white;
  border-color: var(--ink);
}

.field {
  display: grid;
  gap: 8px;
  margin-bottom: 12px;
  font-size: 13px;
  font-weight: 600;
  color: var(--ink-soft);
}

.field input {
  height: 52px;
  border: 1px solid var(--border);
  border-radius: var(--radius-md);
  padding: 0 14px;
  background: var(--surface);
}

.hint {
  margin: 0;
  font-size: 13px;
  color: var(--ink-faint);
}
</style>
