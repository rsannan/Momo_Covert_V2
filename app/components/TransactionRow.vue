<template>
  <div class="row">
    <div class="avatar">{{ initials }}</div>
    <div class="body">
      <p class="name">{{ tx.counterparty }}</p>
      <p class="meta">{{ tx.type }} · {{ when }}</p>
    </div>
    <p class="amount" :class="{ in: tx.type === 'receive' }">
      {{ tx.type === 'receive' ? '+' : '-' }}{{ formatGhs(tx.amountMinor).replace('GHS ', '') }}
    </p>
  </div>
</template>

<script setup lang="ts">
import type { TransactionDto } from '~/composables/useSession'

const props = defineProps<{ tx: TransactionDto }>()

const initials = computed(() =>
  props.tx.counterparty
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? '')
    .join(''),
)

const when = computed(() =>
  new Date(props.tx.createdAt).toLocaleDateString(undefined, {
    month: 'short',
    day: 'numeric',
  }),
)
</script>

<style scoped>
.row {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 12px 0;
}

.avatar {
  width: 40px;
  height: 40px;
  border-radius: 50%;
  background: var(--surface);
  border: 1px solid var(--border);
  display: grid;
  place-items: center;
  font-size: 12px;
  font-weight: 700;
}

.body {
  flex: 1;
  min-width: 0;
}

.name,
.meta,
.amount {
  margin: 0;
}

.name {
  font-size: 15px;
  font-weight: 600;
}

.meta {
  margin-top: 2px;
  font-size: 12px;
  color: var(--ink-faint);
  text-transform: capitalize;
}

.amount {
  font-weight: 700;
  font-size: 14px;
}

.amount.in {
  color: var(--success);
}
</style>
