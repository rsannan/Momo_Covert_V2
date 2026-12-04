<template>
  <SlideOver :open="open" @close="$emit('close')">
    <div class="header">
      <div class="header-top">
        <div class="avatar">{{ initials }}</div>
        <button type="button" class="close" aria-label="Close menu" @click="$emit('close')">
          ✕
        </button>
      </div>
      <p class="name">{{ user?.fullName }}</p>
      <p class="phone">{{ prettyPhone(user?.msisdn ?? '') }}</p>
      <span class="badge">Personal account</span>
    </div>

    <div class="body">
      <p class="section">Account</p>
      <div class="group">
        <SettingsRow
          title="Personal details"
          subtitle="Name, number and ID"
          @click="toast('Personal details')"
        />
        <SettingsRow
          title="Statements"
          subtitle="Every transaction on this wallet"
          @click="go('/history')"
        />
      </div>

      <p class="section">Security</p>
      <div class="group">
        <SettingsRow
          title="Security centre"
          subtitle="PIN, app lock and safety settings"
          @click="go('/security')"
        />
      </div>

      <p class="section">Support</p>
      <div class="group">
        <SettingsRow title="Help and support" @click="toast('Help and support')" />
        <SettingsRow title="About MoMo" @click="toast('About MoMo')" />
      </div>

      <button type="button" class="sign-out" @click="confirmSignOut">Sign out</button>
      <p class="version">Momo Covert · Hackathon demo</p>
      <p v-if="notice" class="notice">{{ notice }}</p>
    </div>
  </SlideOver>
</template>

<script setup lang="ts">
import type { UserDto } from '~/composables/useSession'

const props = defineProps<{
  open: boolean
  user: UserDto | null
}>()

const emit = defineEmits<{ close: []; logout: [] }>()
const { closeProfile } = useProfileSheet()

const notice = ref('')

const initials = computed(() =>
  (props.user?.fullName ?? 'M')
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? '')
    .join(''),
)

function go(path: string) {
  closeProfile()
  emit('close')
  void navigateTo(path)
}

function toast(label: string) {
  notice.value = `${label} is not in this demo.`
  setTimeout(() => {
    if (notice.value.startsWith(label)) notice.value = ''
  }, 1800)
}

function confirmSignOut() {
  emit('close')
  emit('logout')
}
</script>

<style scoped>
.header {
  background: var(--brand);
  padding: 20px 24px 24px;
}

.header-top {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
}

.avatar {
  width: 56px;
  height: 56px;
  border-radius: 50%;
  background: rgba(11, 11, 12, 0.1);
  display: grid;
  place-items: center;
  font-weight: 800;
  font-size: 18px;
}

.close {
  width: 36px;
  height: 36px;
  border: 0;
  border-radius: 999px;
  background: rgba(11, 11, 12, 0.08);
  cursor: pointer;
}

.name {
  margin: 12px 0 0;
  font-size: 22px;
  font-weight: 700;
  letter-spacing: -0.3px;
}

.phone {
  margin: 4px 0 0;
  font-size: 13px;
  color: var(--ink-soft);
  font-variant-numeric: tabular-nums;
}

.badge {
  display: inline-block;
  margin-top: 10px;
  padding: 3px 8px;
  border-radius: 999px;
  background: rgba(11, 11, 12, 0.08);
  font-size: 11px;
  font-weight: 600;
}

.body {
  padding: 24px;
  overflow-y: auto;
  flex: 1;
}

.section {
  margin: 20px 0 8px;
  font-size: 11px;
  font-weight: 700;
  color: var(--ink-faint);
  text-transform: uppercase;
  letter-spacing: 0.8px;
}

.section:first-child {
  margin-top: 0;
}

.group {
  border-radius: var(--radius-md);
  overflow: hidden;
  border: 1px solid var(--border);
}

.sign-out {
  margin-top: 32px;
  width: 100%;
  height: 52px;
  border-radius: 999px;
  border: 1px solid var(--border);
  background: transparent;
  color: var(--danger);
  font-weight: 600;
  cursor: pointer;
}

.sign-out:active {
  background: var(--danger-soft);
}

.version {
  margin: 20px 0 0;
  text-align: center;
  font-size: 11px;
  color: var(--ink-faint);
}

.notice {
  margin: 12px 0 0;
  text-align: center;
  font-size: 12px;
  color: var(--ink-soft);
}
</style>
