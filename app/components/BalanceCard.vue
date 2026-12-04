<template>
  <section class="card">
    <div class="top">
      <div>
        <p class="label">{{ label }}</p>
        <p class="balance">{{ hidden ? '••••••' : formatGhs(balanceMinor) }}</p>
      </div>
      <button type="button" class="eye" @click="$emit('toggle')">
        {{ hidden ? 'Show' : 'Hide' }}
      </button>
    </div>
    <div class="actions">
      <button type="button" class="action" @click="$emit('send')">Send</button>
      <button type="button" class="action action--ghost" @click="$emit('cashout')">Cash out</button>
    </div>
  </section>
</template>

<script setup lang="ts">
defineProps<{
  label: string
  balanceMinor: number
  hidden?: boolean
}>()
defineEmits<{ toggle: []; send: []; cashout: [] }>()
</script>

<style scoped>
.card {
  background: var(--ink);
  color: white;
  border-radius: var(--radius-lg);
  padding: var(--space-lg);
}

.top {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  gap: var(--space-md);
}

.label {
  margin: 0;
  color: rgba(255, 255, 255, 0.7);
  font-size: 13px;
}

.balance {
  margin: 8px 0 0;
  font-size: 30px;
  font-weight: 700;
  letter-spacing: -0.02em;
}

.eye {
  border: 0;
  background: rgba(255, 255, 255, 0.12);
  color: white;
  border-radius: 999px;
  padding: 8px 12px;
  font-size: 12px;
  font-weight: 600;
  cursor: pointer;
}

.actions {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 10px;
  margin-top: var(--space-lg);
}

.action {
  height: 44px;
  border: 0;
  border-radius: var(--radius-sm);
  background: var(--brand);
  color: var(--ink);
  font-weight: 700;
  cursor: pointer;
}

.action--ghost {
  background: rgba(255, 255, 255, 0.12);
  color: white;
}
</style>
