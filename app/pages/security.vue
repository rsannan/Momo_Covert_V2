<template>
  <div class="root">
    <Screen scroll with-nav>
      <ScreenHeader title="Security centre" subtitle="Protect your MoMo wallet" />
      <div class="group">
        <SettingsRow
          title="MoMo Safety"
          :subtitle="safetySubtitle"
          @click="navigateTo('/safety')"
        />
        <SettingsRow title="Change PIN" subtitle="Not in this demo" @click="toast = 'Not in this demo.'" />
        <SettingsRow title="Trusted devices" subtitle="Not in this demo" @click="toast = 'Not in this demo.'" />
      </div>
      <p v-if="toast" class="toast">{{ toast }}</p>
    </Screen>
    <BottomNav />
  </div>
</template>

<script setup lang="ts">
const { security, loadSecurity } = useSession()
const toast = ref('')

const safetySubtitle = computed(() => {
  if (!security.value) return 'Loading…'
  return security.value.safetyActive
    ? 'Active · Safety PIN enabled'
    : 'Set a Safety PIN for duress'
})

onMounted(() => {
  void loadSecurity()
})

watch(toast, (value) => {
  if (!value) return
  window.setTimeout(() => {
    if (toast.value === value) toast.value = ''
  }, 1800)
})
</script>

<style scoped>
.root {
  position: relative;
  min-height: 100%;
}

.group {
  border-radius: var(--radius-md);
  overflow: hidden;
  border: 1px solid var(--border);
}

.toast {
  margin-top: 16px;
  color: var(--ink-soft);
  font-size: 13px;
}
</style>
