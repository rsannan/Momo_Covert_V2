<template>
  <div class="app-shell">
    <div class="phone-frame">
      <div class="phone-frame__screen">
        <NuxtPage />
        <ProfileSheet
          :open="profileOpen"
          :user="user"
          @close="closeProfile"
          @logout="onLogout"
        />
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
const { open: profileOpen, closeProfile } = useProfileSheet()
const { user, logout } = useSession()

async function onLogout() {
  closeProfile()
  await logout()
  await navigateTo('/')
}
</script>

<style scoped>
.phone-frame__screen {
  position: relative;
  height: 100%;
  min-height: inherit;
  overflow: hidden;
  background: var(--surface-alt);
}
</style>
