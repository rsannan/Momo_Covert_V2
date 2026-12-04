<template>
  <header class="header">
    <button v-if="back" type="button" class="back" @click="$emit('back')">←</button>
    <div>
      <h1>{{ title }}</h1>
      <p v-if="subtitle">{{ subtitle }}</p>
    </div>
  </header>
</template>

<script setup lang="ts">
defineProps<{ title: string; subtitle?: string; back?: boolean }>()
defineEmits<{ back: [] }>()
</script>

<style scoped>
.header {
  display: flex;
  align-items: flex-start;
  gap: 12px;
  margin-bottom: var(--space-lg);
}

.back {
  width: 36px;
  height: 36px;
  border: 0;
  border-radius: 50%;
  background: var(--surface);
  cursor: pointer;
}

h1 {
  margin: 0;
  font-size: 22px;
}

p {
  margin: 4px 0 0;
  color: var(--ink-soft);
  font-size: 13px;
}
</style>
