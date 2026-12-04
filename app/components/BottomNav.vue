<template>
  <nav class="nav">
    <button
      v-for="item in items"
      :key="item.key"
      type="button"
      class="item"
      :class="{ 'item--active': item.key === active }"
      @click="onSelect(item.key)"
    >
      <span class="icon">{{ item.icon }}</span>
      <span>{{ item.label }}</span>
    </button>
  </nav>
</template>

<script setup lang="ts">
type Tab = 'home' | 'history' | 'profile'

defineProps<{ active: Tab }>()

const emit = defineEmits<{ select: [Tab] }>()
const { openProfile } = useProfileSheet()

const items: Array<{ key: Tab; label: string; icon: string }> = [
  { key: 'home', label: 'Home', icon: '⌂' },
  { key: 'history', label: 'History', icon: '≡' },
  { key: 'profile', label: 'Profile', icon: '☺' },
]

function onSelect(tab: Tab) {
  emit('select', tab)
  if (tab === 'home') void navigateTo('/home')
  else if (tab === 'history') void navigateTo('/history')
  else openProfile()
}
</script>

<style scoped>
.nav {
  position: absolute;
  left: 0;
  right: 0;
  bottom: 0;
  z-index: 10;
  height: 72px;
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  background: var(--surface);
  border-top: 1px solid var(--border);
  padding-bottom: env(safe-area-inset-bottom);
}

.item {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 4px;
  border: 0;
  background: transparent;
  color: var(--ink-faint);
  font-size: 11px;
  font-weight: 600;
  cursor: pointer;
}

.item--active {
  color: var(--ink);
}

.icon {
  font-size: 16px;
  line-height: 1;
}
</style>
