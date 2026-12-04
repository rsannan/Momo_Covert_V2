<template>
  <button type="button" class="row" @click="$emit('click')">
    <div>
      <p class="title">{{ title }}</p>
      <p v-if="subtitle" class="sub">{{ subtitle }}</p>
    </div>
    <span class="chev">›</span>
  </button>
</template>

<script setup lang="ts">
defineProps<{ title: string; subtitle?: string }>()
defineEmits<{ click: [] }>()
</script>

<style scoped>
.row {
  width: 100%;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  padding: 14px 16px;
  border: 0;
  background: var(--surface);
  text-align: left;
  cursor: pointer;
}

.title {
  margin: 0;
  font-size: 15px;
  font-weight: 600;
}

.sub {
  margin: 4px 0 0;
  font-size: 12px;
  color: var(--ink-soft);
}

.chev {
  color: var(--ink-faint);
  font-size: 22px;
}
</style>
