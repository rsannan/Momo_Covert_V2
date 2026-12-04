<template>
  <nav class="nav">
    <NuxtLink
      v-for="item in items"
      :key="item.to"
      :to="item.to"
      class="item"
      :class="{ 'item--active': route.path === item.to }"
    >
      <span class="icon">{{ item.icon }}</span>
      <span>{{ item.label }}</span>
    </NuxtLink>
  </nav>
</template>

<script setup lang="ts">
const route = useRoute()
const items = [
  { to: '/home', label: 'Home', icon: '⌂' },
  { to: '/send', label: 'Send', icon: '↗' },
  { to: '/history', label: 'History', icon: '≡' },
  { to: '/security', label: 'Security', icon: '◎' },
]
</script>

<style scoped>
.nav {
  position: absolute;
  left: 0;
  right: 0;
  bottom: 0;
  height: 72px;
  display: grid;
  grid-template-columns: repeat(4, 1fr);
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
  text-decoration: none;
  color: var(--ink-faint);
  font-size: 11px;
  font-weight: 600;
}

.item--active {
  color: var(--ink);
}

.icon {
  font-size: 16px;
  line-height: 1;
}
</style>
