<template>
  <Screen scroll>
    <div class="login">
      <div class="brand">
        <div class="mark">MC</div>
        <span>Momo Covert</span>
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
        <PinDots :filled="pin.length" :error="Boolean(error)" :busy="busy" />
        <div class="pin__status">
          <template v-if="busy">
            <AppSpinner size="sm" />
            <span>Checking PIN…</span>
          </template>
          <p v-else-if="error" class="pin__error">{{ error }}</p>
          <p v-else class="pin__hint">Your PIN stays on the server.</p>
        </div>
      </div>

      <Keypad :disabled="busy" @digit="onDigit" @backspace="pin = pin.slice(0, -1)" />

      <p class="footer">
        New here?
        <NuxtLink to="/signup">Create an account</NuxtLink>
      </p>
    </div>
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
.login {
  display: flex;
  flex-direction: column;
  min-height: 100%;
  padding-bottom: 12px;
}

.brand {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  margin-top: 8px;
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
  margin: 28px 0 22px;
  text-align: center;
}

.heading h1 {
  margin: 0;
  font-size: 28px;
  letter-spacing: -0.03em;
}

.heading p {
  margin: 8px 0 0;
  color: var(--ink-soft);
  font-size: 14px;
  line-height: 1.4;
}

.field {
  display: grid;
  gap: 8px;
  margin: 0 auto 28px;
  width: 100%;
  max-width: 320px;
  font-size: 13px;
  font-weight: 600;
  color: var(--ink-soft);
  text-align: center;
}

.field input {
  height: 52px;
  border: 1px solid var(--border);
  border-radius: var(--radius-md);
  padding: 0 14px;
  background: var(--surface);
  box-shadow: 0 1px 0 rgba(11, 11, 12, 0.03);
  text-align: center;
}

.pin {
  text-align: center;
  margin-bottom: 28px;
}

.pin__status {
  min-height: 28px;
  margin-top: 14px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  font-size: 13px;
  color: var(--ink-soft);
}

.pin__hint {
  margin: 0;
  color: var(--ink-faint);
}

.pin__error {
  margin: 0;
  color: var(--danger);
  font-weight: 600;
}

.footer {
  margin-top: auto;
  padding-top: 28px;
  text-align: center;
  color: var(--ink-soft);
  font-size: 14px;
}

.footer a {
  color: var(--ink);
  font-weight: 700;
}
</style>
