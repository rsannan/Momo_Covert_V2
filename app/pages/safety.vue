<template>
  <Screen scroll>
    <ScreenHeader
      :title="done ? 'MoMo Safety is on' : 'MoMo Safety'"
      :subtitle="done ? 'Your Safety PIN is ready.' : 'A second PIN opens a decoy wallet.'"
      back
      @back="navigateTo(done ? '/home' : '/security')"
    />

    <div v-if="done" class="done">
      <p>Same success screen in every session. The server decides what stuck.</p>
      <PrimaryButton @click="navigateTo('/home')">Back to home</PrimaryButton>
    </div>

    <div v-else class="stack">
      <section>
        <h2>1. Choose a plan</h2>
        <div class="plans">
          <button
            v-for="item in plans"
            :key="item.id"
            type="button"
            class="plan"
            :class="{ active: plan === item.id }"
            @click="plan = item.id"
          >
            <strong>{{ item.title }}</strong>
            <span>{{ item.price }}</span>
            <small>{{ item.note }}</small>
          </button>
        </div>
      </section>

      <section>
        <h2>2. Confirm with MoMo PIN</h2>
        <label class="field">
          <span>Current MoMo PIN</span>
          <input v-model="pin" inputmode="numeric" maxlength="4" placeholder="Enter 4 digits" />
        </label>
      </section>

      <section>
        <h2>3. Set Safety PIN</h2>
        <label class="field">
          <span>Safety PIN</span>
          <input v-model="safetyPin" inputmode="numeric" maxlength="4" placeholder="Enter 4 digits" />
        </label>
        <label class="field">
          <span>Confirm Safety PIN</span>
          <input v-model="confirmPin" inputmode="numeric" maxlength="4" placeholder="Enter 4 digits" />
        </label>
      </section>

      <section>
        <h2>4. Decoy balance</h2>
        <div class="tabs">
          <button type="button" :class="{ active: displayKind === 'flat' }" @click="displayKind = 'flat'">
            Flat amount
          </button>
          <button
            type="button"
            :class="{ active: displayKind === 'percent' }"
            @click="displayKind = 'percent'"
          >
            Percentage
          </button>
        </div>
        <label v-if="displayKind === 'flat'" class="field">
          <span>Decoy balance (GHS)</span>
          <input v-model="flatAmount" inputmode="decimal" placeholder="24.50" />
        </label>
        <label v-else class="field">
          <span>Percent of real balance</span>
          <input v-model="percentAmount" inputmode="numeric" maxlength="3" placeholder="10" />
        </label>
        <p class="hint">Preview: {{ displaySummary }}</p>
      </section>

      <p v-if="error" class="error">{{ error }}</p>
      <PrimaryButton :loading="saving" @click="submit">
        {{ active ? 'Update MoMo Safety' : 'Activate MoMo Safety' }}
      </PrimaryButton>
    </div>
  </Screen>
</template>

<script setup lang="ts">
const { security, loadSecurity, subscribeSafety } = useSession()

const plans = [
  { id: '1', title: '1 month', price: 'GHS 5', note: 'Monthly' },
  { id: '3', title: '3 months', price: 'GHS 12', note: 'Popular' },
  { id: '12', title: '12 months', price: 'GHS 40', note: 'Best value' },
] as const

const plan = ref<'1' | '3' | '12'>('3')
const pin = ref('')
const safetyPin = ref('')
const confirmPin = ref('')
const displayKind = ref<'flat' | 'percent'>('flat')
const flatAmount = ref('24.50')
const percentAmount = ref('10')
const saving = ref(false)
const done = ref(false)
const error = ref<string | null>(null)

const active = computed(() => security.value?.safetyActive ?? false)

const displaySummary = computed(() => {
  if (displayKind.value === 'flat') {
    const minor = formatAmountInput(flatAmount.value)
    return minor > 0 ? formatGhs(minor) : '—'
  }
  const percent = Number.parseInt(percentAmount.value, 10)
  return Number.isFinite(percent) && percent > 0 ? `${percent}% of balance` : '—'
})

onMounted(async () => {
  await loadSecurity()
  if (security.value?.displayKind && security.value.displayValue != null) {
    displayKind.value = security.value.displayKind
    if (security.value.displayKind === 'flat') {
      flatAmount.value = (security.value.displayValue / 100).toFixed(2)
    } else {
      percentAmount.value = String(security.value.displayValue)
    }
  }
})

async function submit() {
  if (saving.value) return
  error.value = null

  if (!/^\d{4}$/.test(pin.value)) {
    error.value = 'Enter your current MoMo PIN to confirm.'
    return
  }

  const changingPin = safetyPin.value.length > 0 || confirmPin.value.length > 0
  if (!active.value || changingPin) {
    if (!/^\d{4}$/.test(safetyPin.value) || safetyPin.value !== confirmPin.value) {
      error.value = active.value
        ? 'Enter a matching new Safety PIN, or leave both blank.'
        : 'Enter a matching 4-digit Safety PIN.'
      return
    }
  }

  const displayValue =
    displayKind.value === 'flat'
      ? formatAmountInput(flatAmount.value)
      : Number.parseInt(percentAmount.value, 10)

  if (!Number.isFinite(displayValue) || displayValue <= 0) {
    error.value = 'Enter a valid decoy flat amount or percent.'
    return
  }

  saving.value = true
  try {
    await subscribeSafety({
      plan: plan.value,
      pin: pin.value,
      safetyPin: safetyPin.value || undefined,
      displayKind: displayKind.value,
      displayValue,
    })
    done.value = true
  } catch (caught: unknown) {
    const messages: Record<string, string> = {
      invalid_credentials: 'That MoMo PIN is not correct.',
      safety_pin_must_differ: 'Safety PIN must differ from your MoMo PIN.',
      safety_pin_too_weak: 'Choose a stronger Safety PIN.',
      safety_pin_required: 'A Safety PIN is required.',
      invalid_request: 'Check the decoy amount and try again.',
    }
    error.value = messages[apiStatus(caught)] ?? 'Could not update MoMo Safety.'
  } finally {
    saving.value = false
  }
}
</script>

<style scoped>
.stack {
  display: grid;
  gap: 24px;
}

h2 {
  margin: 0 0 12px;
  font-size: 15px;
}

.plans {
  display: grid;
  gap: 8px;
}

.plan {
  display: grid;
  gap: 2px;
  text-align: left;
  padding: 14px;
  border-radius: var(--radius-md);
  border: 1px solid var(--border);
  background: var(--surface);
  cursor: pointer;
}

.plan.active {
  border-color: var(--ink);
  box-shadow: inset 0 0 0 1px var(--ink);
}

.plan small {
  color: var(--ink-faint);
}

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

.tabs {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 8px;
  margin-bottom: 12px;
}

.tabs button {
  height: 40px;
  border: 1px solid var(--border);
  border-radius: var(--radius-sm);
  background: var(--surface);
  font-weight: 600;
  cursor: pointer;
}

.tabs button.active {
  background: var(--ink);
  color: white;
  border-color: var(--ink);
}

.hint,
.error {
  font-size: 13px;
}

.hint {
  color: var(--ink-faint);
}

.error {
  color: var(--danger);
}

.done {
  display: grid;
  gap: 16px;
}

.done p {
  color: var(--ink-soft);
}
</style>
