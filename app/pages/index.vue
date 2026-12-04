<template>
  <Screen scroll>
    <div class="brand">
      <div class="mark">MoMo</div>
      <span>MTN Mobile Money</span>
    </div>

    <div class="heading">
      <h1>Welcome back</h1>
      <p>Enter your 4-digit PIN to open your wallet.</p>
    </div>

    <label class="field">
      <span>MoMo number</span>
      <input v-model="msisdn" inputmode="tel" maxlength="12" placeholder="024 000 0000" />
    </label>

    <div class="pin">
      <PinDots :filled="pin.length" :error="Boolean(error)" />
      <p v-if="busy" class="status">Checking PIN…</p>
      <p v-else-if="error" class="error">{{ error }}</p>
      <p v-else class="status">Your PIN stays on the server.</p>
    </div>

    <Keypad :disabled="busy" @digit="onDigit" @backspace="pin = pin.slice(0, -1)" />

    <p class="footer">
      New here?
      <NuxtLink to="/signup">Create an account</NuxtLink>
    </p>
  </Screen>
</template>

<script setup lang="ts">
const { login } = useSession()
const msisdn = ref('0244123456')
const pin = ref('')
const busy = ref(false)
const error = ref<string | null>(null)

async function submit(value: string) {
  if (busy.value) return
  busy.value = true
  error.value = null
  try {
    await login(msisdn.value, value)
    await navigateTo('/home')
  } catch (caught: unknown) {
    error.value =
      apiStatus(caught) === 'invalid_credentials'
        ? 'That PIN is not correct. Try again.'
        : 'Cannot reach the server. Check your connection.'
    pin.value = ''
  } finally {
    busy.value = false
  }
}

function onDigit(digit: string) {
  if (busy.value) return
  const next = `${pin.value}${digit}`.slice(0, 4)
  pin.value = next
  error.value = null
  if (next.length === 4) void submit(next)
}
</script>

<style scoped>
.brand {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-top: 16px;
  color: var(--ink-soft);
  font-size: 13px;
  font-weight: 600;
}

.mark {
  background: var(--brand);
  color: var(--ink);
  padding: 8px 12px;
  border-radius: var(--radius-sm);
  font-weight: 800;
}

.heading {
  margin: 28px 0 20px;
}

.heading h1 {
  margin: 0;
  font-size: 30px;
}

.heading p {
  margin: 8px 0 0;
  color: var(--ink-soft);
}

.field {
  display: grid;
  gap: 8px;
  margin-bottom: 28px;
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

.pin {
  text-align: center;
  margin-bottom: 24px;
}

.status,
.error {
  margin: 12px 0 0;
  font-size: 13px;
}

.status {
  color: var(--ink-faint);
}

.error {
  color: var(--danger);
}

.footer {
  margin-top: 28px;
  text-align: center;
  color: var(--ink-soft);
  font-size: 14px;
}

.footer a {
  color: var(--ink);
  font-weight: 700;
}
</style>
