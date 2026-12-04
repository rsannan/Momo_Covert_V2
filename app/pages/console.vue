<template>
  <Screen scroll>
    <ScreenHeader title="Safety console" subtitle="Simulated alert log" />

    <label class="field">
      <span>Console token</span>
      <input v-model="token" type="password" placeholder="console-dev-token" />
    </label>
    <PrimaryButton :loading="loading" @click="load">Load alerts</PrimaryButton>

    <p v-if="error" class="error">{{ error }}</p>

    <div v-if="alerts.length" class="list">
      <article v-for="alert in alerts" :key="alert.id" class="card">
        <div class="meta">
          <strong>{{ alert.kind }}</strong>
          <span>{{ formatWhen(alert.createdAt) }}</span>
        </div>
        <p class="who">{{ alert.fullName }} · {{ alert.msisdn }}</p>
        <p class="body">{{ alert.body }}</p>
      </article>
    </div>
    <p v-else-if="loaded" class="empty">No alerts yet.</p>
  </Screen>
</template>

<script setup lang="ts">
type AlertDto = {
  id: string
  kind: string
  status: string
  body: string
  msisdn: string
  fullName: string
  createdAt: string
}

const token = ref('console-dev-token')
const alerts = ref<AlertDto[]>([])
const loading = ref(false)
const loaded = ref(false)
const error = ref<string | null>(null)

function formatWhen(value: string) {
  return new Date(value).toLocaleString()
}

async function load() {
  loading.value = true
  error.value = null
  try {
    const data = await $fetch<{ alerts: AlertDto[] }>('/api/console/alerts', {
      query: { token: token.value },
    })
    alerts.value = data.alerts
    loaded.value = true
  } catch {
    error.value = 'Unauthorized or server error.'
    alerts.value = []
  } finally {
    loading.value = false
  }
}
</script>

<style scoped>
.field {
  display: grid;
  gap: 8px;
  margin-bottom: 12px;
  font-size: 13px;
  font-weight: 600;
  color: var(--ink-soft);
}

.field input {
  height: 52px;
  border: 1px solid var(--border);
  border-radius: var(--radius-md);
  padding: 0 14px;
  background: var(--surface);
}

.list {
  display: grid;
  gap: 10px;
  margin-top: 20px;
}

.card {
  background: var(--surface);
  border-radius: var(--radius-md);
  padding: 14px;
}

.meta {
  display: flex;
  justify-content: space-between;
  gap: 8px;
  font-size: 12px;
}

.meta span,
.who {
  color: var(--ink-faint);
}

.who,
.body {
  margin: 8px 0 0;
  font-size: 13px;
}

.body {
  color: var(--ink-soft);
  line-height: 1.4;
}

.error,
.empty {
  margin-top: 16px;
  font-size: 13px;
}

.error {
  color: var(--danger);
}

.empty {
  color: var(--ink-faint);
}
</style>
