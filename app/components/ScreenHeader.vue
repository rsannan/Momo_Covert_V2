<template>
  <header class="header" :class="{ 'header--center': center }">
    <button v-if="back" type="button" class="back" aria-label="Go back" @click="$emit('back')">
      ←
    </button>
    <div class="titles">
      <h1>{{ title }}</h1>
      <p v-if="subtitle">{{ subtitle }}</p>
    </div>
    <div v-if="back && center" class="back-spacer" aria-hidden="true" />
  </header>
</template>

<script setup lang="ts">
withDefaults(
  defineProps<{
    title: string
    subtitle?: string
    back?: boolean
    center?: boolean
  }>(),
  { center: false },
)
defineEmits<{ back: [] }>()
</script>

<style scoped>
.header {
  display: flex;
  align-items: flex-start;
  gap: 12px;
  margin-bottom: var(--space-lg);
}

.header--center {
  align-items: center;
  margin-bottom: var(--space-xl);
}

.back,
.back-spacer {
  width: 40px;
  height: 40px;
  flex-shrink: 0;
}

.back {
  border: 0;
  border-radius: 50%;
  background: var(--surface);
  box-shadow: 0 1px 0 rgba(11, 11, 12, 0.04);
  cursor: pointer;
  font-size: 18px;
  display: grid;
  place-items: center;
  color: var(--ink);
}

.back:active {
  background: var(--border);
}

.titles {
  flex: 1;
  min-width: 0;
}

.header--center .titles {
  text-align: center;
}

h1 {
  margin: 0;
  font-size: 18px;
  font-weight: 700;
  letter-spacing: -0.02em;
}

.header--center h1 {
  font-size: 17px;
}

p {
  margin: 4px 0 0;
  color: var(--ink-soft);
  font-size: 13px;
  line-height: 1.35;
}
</style>
