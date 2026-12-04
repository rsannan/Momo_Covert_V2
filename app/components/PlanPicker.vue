<template>
  <div class="plans">
    <button
      v-for="item in plans"
      :key="item.id"
      type="button"
      class="plan"
      :class="{
        'plan--selected': modelValue === item.id,
        'plan--current': currentPlan === item.id,
      }"
      @click="$emit('update:modelValue', item.id)"
    >
      <div class="plan__top">
        <strong>{{ item.title }}</strong>
        <span class="radio" :class="{ on: modelValue === item.id }" />
      </div>
      <p class="plan__price">{{ item.price }}</p>
      <p class="plan__note">{{ item.note }}</p>
      <span v-if="item.badge" class="plan__badge">{{ item.badge }}</span>
      <span v-if="currentPlan === item.id" class="plan__current">Current</span>
    </button>
  </div>
</template>

<script setup lang="ts">
defineProps<{
  modelValue: '1' | '3' | '12'
  plans: Array<{
    id: '1' | '3' | '12'
    title: string
    price: string
    note: string
    badge?: string
  }>
  currentPlan?: '1' | '3' | '12' | null
}>()

defineEmits<{ 'update:modelValue': ['1' | '3' | '12'] }>()
</script>

<style scoped>
.plans {
  display: grid;
  gap: 8px;
}

.plan {
  position: relative;
  display: grid;
  gap: 2px;
  text-align: left;
  padding: 14px;
  border-radius: var(--radius-md);
  border: 1px solid var(--border);
  background: var(--surface);
  cursor: pointer;
}

.plan--selected {
  border-color: var(--ink);
  box-shadow: inset 0 0 0 1px var(--ink);
}

.plan--current:not(.plan--selected) {
  border-color: rgba(18, 137, 79, 0.35);
}

.plan__top {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 8px;
}

.radio {
  width: 18px;
  height: 18px;
  border-radius: 50%;
  border: 2px solid var(--border);
}

.radio.on {
  border-color: var(--ink);
  box-shadow: inset 0 0 0 4px var(--ink);
}

.plan__price {
  margin: 4px 0 0;
  font-size: 15px;
  font-weight: 700;
}

.plan__note {
  margin: 2px 0 0;
  font-size: 12px;
  color: var(--ink-faint);
}

.plan__badge,
.plan__current {
  position: absolute;
  font-size: 10px;
  font-weight: 700;
  padding: 3px 8px;
  border-radius: 999px;
}

.plan__badge {
  top: 12px;
  right: 44px;
  background: var(--brand);
  color: var(--ink);
}

.plan__current {
  right: 14px;
  bottom: 12px;
  background: rgba(18, 137, 79, 0.12);
  color: var(--success);
}
</style>
