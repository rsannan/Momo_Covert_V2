<template>
  <div class="root">
    <Screen scroll>
      <ScreenHeader
        title="Security centre"
        subtitle="Protect your MoMo wallet"
        back
        @back="navigateTo('/home')"
      />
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
  </div>
</template>

<script setup lang="ts">
const { security, loadSecurity } = useSession()
const toast = ref('')

const safetySubtitle = computed(() => {
  if (!security.value) return 'Loading…'
  return security.value.safetyActive
    ? 'Active · Safety PIN enabled'
    : 'Set up MoMo Safety'
})

onMounted(() => {
  void loadSecurity()
})

watch(toast, (value) => {
  if (!value || !import.meta.client) return
  setTimeout(() => {
    if (toast.value === value) toast.value = ''
  }, 1800)
})
</script>

<style scoped>
.root {
  position: relative;
  height: 100%;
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
