<template>
  <div class="screen" :class="{ 'screen--nav': withNav }">
    <div class="screen__inner" :class="{ 'screen__inner--scroll': scroll }">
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
  min-height: 100%;
  background: var(--surface-alt);
}

.screen--nav {
  padding-bottom: 84px;
}

.screen__inner {
  padding: var(--space-md);
}

.screen__inner--scroll {
  overflow-y: auto;
}
</style>
