<template>
  <div class="screen" :class="{ 'screen--nav': withNav }">
    <div class="screen__inner">
      <slot />
    </div>
  </div>
</template>

<script setup lang="ts">
defineProps<{
  scroll?: boolean
  withNav?: boolean
}>()
</script>

<style scoped>
.screen {
  height: 100%;
  min-height: 100%;
  background: var(--surface-alt);
  overflow-x: hidden;
  overflow-y: auto;
  -webkit-overflow-scrolling: touch;
  overscroll-behavior: contain;
}

.screen--nav {
  padding-bottom: 84px;
}

.screen__inner {
  padding: var(--space-md);
  padding-bottom: calc(var(--space-xl) + env(safe-area-inset-bottom));
}
</style>
