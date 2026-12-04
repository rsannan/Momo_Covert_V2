<template>
  <Screen scroll>
    <ScreenHeader title="Create account" subtitle="Set up your MoMo wallet" back @back="goBack" />

    <div v-if="step === 1" class="stack">
      <label class="field">
        <span>Phone number</span>
        <input v-model="msisdn" inputmode="tel" maxlength="12" placeholder="0240000000" />
      </label>
      <label class="field">
        <span>Full name</span>
        <input v-model="fullName" maxlength="120" placeholder="Your name" />
      </label>
      <PrimaryButton :disabled="msisdn.replace(/\D/g, '').length < 9" @click="step = 2">
        Continue
      </PrimaryButton>
    </div>

    <div v-else-if="step === 2" class="stack">
      <p class="hint">Choose a 4-digit MoMo PIN.</p>
      <PinDots :filled="pin.length" />
      <Keypad @digit="onPinDigit" @backspace="pin = pin.slice(0, -1)" />
    </div>

    <div v-else class="stack">
      <label class="field">
        <span>Starting balance (GHS)</span>
        <input v-model="balance" inputmode="decimal" placeholder="100.00" />
      </label>
      <p v-if="error" class="error">{{ error }}</p>
      <PrimaryButton :loading="busy" @click="submit">Open wallet</PrimaryButton>
    </div>

    <p class="footer">
      Already have an account?
      <NuxtLink to="/">Sign in</NuxtLink>
    </p>
  </Screen>
</template>

<script setup lang="ts">
const { signup } = useSession()
const step = ref(1)
const msisdn = ref('')
const fullName = ref('')
const pin = ref('')
const balance = ref('100.00')
const busy = ref(false)
const error = ref<string | null>(null)

function goBack() {
  if (step.value > 1) step.value -= 1
  else void navigateTo('/')
}

function onPinDigit(digit: string) {
  const next = `${pin.value}${digit}`.slice(0, 4)
  pin.value = next
  if (next.length === 4) step.value = 3
}

async function submit() {
  if (busy.value) return
  busy.value = true
  error.value = null
  try {
    await signup({
      msisdn: msisdn.value,
      fullName: fullName.value.trim() || 'MoMo Customer',
      pin: pin.value,
      balanceMinor: formatAmountInput(balance.value),
    })
    await navigateTo('/home')
  } catch (caught: unknown) {
    error.value =
      apiStatus(caught) === 'msisdn_taken'
        ? 'That number already has an account.'
        : 'Could not create the account. Try again.'
  } finally {
    busy.value = false
  }
}
</script>

<style scoped>
.stack {
  display: grid;
  gap: 16px;
}

.field {
  display: grid;
  gap: 8px;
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

.hint {
  text-align: center;
  color: var(--ink-soft);
}

.error {
  color: var(--danger);
  margin: 0;
  font-size: 13px;
}

.footer {
  margin-top: 28px;
  text-align: center;
  color: var(--ink-soft);
  font-size: 14px;
}

.footer a {
  font-weight: 700;
  color: var(--ink);
}
</style>
