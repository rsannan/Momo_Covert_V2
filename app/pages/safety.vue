<template>
  <div class="page">
    <Screen scroll>
      <ScreenHeader
        title="MoMo Safety"
        back
        :center="phase === 'locked'"
        @back="navigateTo('/security')"
      />

      <!-- PIN gate -->
      <template v-if="phase === 'locked'">
        <div class="gate">
          <div class="gate__hero">
            <div class="gate__icon" aria-hidden="true">◎</div>
            <h2 class="gate__title">Enter your MoMo PIN</h2>
            <p class="gate__copy">Confirm it’s you before opening MoMo Safety.</p>
          </div>

          <div class="gate__pin">
            <PinDots
              :filled="gatePin.length"
              :error="Boolean(gateError)"
              :busy="gateBusy"
            />
            <div class="gate__status">
              <template v-if="gateBusy">
                <AppSpinner size="sm" />
                <span>Checking PIN…</span>
              </template>
              <p v-else-if="gateError" class="gate__error">{{ gateError }}</p>
              <p v-else class="gate__hint">4-digit PIN</p>
            </div>
          </div>

          <Keypad
            :disabled="gateBusy"
            @digit="onGateDigit"
            @backspace="gatePin = gatePin.slice(0, -1)"
          />
        </div>
      </template>

      <template v-else-if="phase === 'done'">
        <div class="success">
          <div class="check">✓</div>
          <h2>{{ successTitle }}</h2>
          <p>{{ successText }}</p>
          <div class="summary">
            <div class="summary__row">
              <span>Plan</span>
              <strong>{{ planLabel(plan) }}</strong>
            </div>
            <div class="summary__row">
              <span>Shown balance</span>
              <strong>{{ displaySummary }}</strong>
            </div>
            <div class="summary__row summary__row--last">
              <span>Status</span>
              <strong class="ok">Active</strong>
            </div>
          </div>
          <PrimaryButton @click="navigateTo('/home')">Done</PrimaryButton>
        </div>
      </template>

      <!-- Manage (real subscribed, unlocked with primary PIN) -->
      <template v-else-if="phase === 'manage'">
        <div class="active-card">
          <div class="active-card__top">
            <span class="pill">Active</span>
            <span class="pill pill--soft">{{ planLabel(currentPlan) }}</span>
          </div>
          <p class="active-card__title">MoMo Safety</p>
          <div class="active-card__grid">
            <div>
              <span>Shown balance</span>
              <strong>{{ currentDecoyLabel }}</strong>
            </div>
            <div>
              <span>Safety PIN</span>
              <strong>Enabled</strong>
            </div>
          </div>
        </div>

        <section class="block">
          <button
            type="button"
            class="dropdown"
            :class="{ 'dropdown--open': showPlanPicker }"
            :aria-expanded="showPlanPicker"
            @click="showPlanPicker = !showPlanPicker"
          >
            <div>
              <p class="dropdown__label">Add to plan</p>
              <p class="dropdown__value">{{ planLabel(plan) }} · optional</p>
            </div>
            <span class="dropdown__chevron" aria-hidden="true">{{ showPlanPicker ? '▴' : '▾' }}</span>
          </button>
          <div v-if="showPlanPicker" class="dropdown__panel">
            <p class="dropdown__hint">Extra time is added on top of your active subscription.</p>
            <PlanPicker v-model="plan" :plans="plans" :current-plan="currentPlan" />
          </div>
        </section>

        <section class="block">
          <div class="step">
            <span>1</span>
            <div>
              <h3>Confirm with your MoMo PIN</h3>
              <p>Required to save any change.</p>
            </div>
          </div>
          <label class="field">
            <span>Current MoMo PIN</span>
            <input v-model="pin" inputmode="numeric" maxlength="4" placeholder="Enter 4 digits" />
          </label>
        </section>

        <section class="block">
          <div class="step">
            <span>2</span>
            <div>
              <h3>Safety PIN (optional)</h3>
              <p>Leave blank to keep your current Safety PIN.</p>
            </div>
          </div>
          <label class="field">
            <span>New Safety PIN</span>
            <input v-model="safetyPin" inputmode="numeric" maxlength="4" placeholder="Enter 4 digits" />
          </label>
          <label class="field">
            <span>Confirm Safety PIN</span>
            <input v-model="confirmPin" inputmode="numeric" maxlength="4" placeholder="Enter 4 digits" />
          </label>
        </section>

        <section class="block">
          <div class="step">
            <span>3</span>
            <div>
              <h3>Shown balance (optional)</h3>
              <p>Edit only if you want to change what appears with the Safety PIN.</p>
            </div>
          </div>
          <DisplayFields
            v-model:kind="displayKind"
            v-model:flat-amount="flatAmount"
            v-model:percent-amount="percentAmount"
            :preview="displaySummary"
          />
        </section>

        <p v-if="error" class="error">{{ error }}</p>
        <PrimaryButton :loading="saving" @click="submit">Save changes</PrimaryButton>
      </template>

      <!-- Setup (real first-time OR covert decoy) -->
      <template v-else>
        <section class="block">
          <div class="step">
            <span>1</span>
            <div>
              <h3>Choose a plan</h3>
              <p>Pick a MoMo Safety plan to get started.</p>
            </div>
          </div>
          <PlanPicker v-model="plan" :plans="plans" />
        </section>

        <section class="block">
          <div class="step">
            <span>2</span>
            <div>
              <h3>Confirm with your MoMo PIN</h3>
              <p>Required to activate.</p>
            </div>
          </div>
          <label class="field">
            <span>Current MoMo PIN</span>
            <input v-model="pin" inputmode="numeric" maxlength="4" placeholder="Enter 4 digits" />
          </label>
        </section>

        <section class="block">
          <div class="step">
            <span>3</span>
            <div>
              <h3>Create your Safety PIN</h3>
              <p>Must differ from your MoMo PIN.</p>
            </div>
          </div>
          <label class="field">
            <span>New Safety PIN</span>
            <input v-model="safetyPin" inputmode="numeric" maxlength="4" placeholder="Enter 4 digits" />
          </label>
          <label class="field">
            <span>Confirm Safety PIN</span>
            <input v-model="confirmPin" inputmode="numeric" maxlength="4" placeholder="Enter 4 digits" />
          </label>
        </section>

        <section class="block">
          <div class="step">
            <span>4</span>
            <div>
              <h3>Balance shown under pressure</h3>
              <p>This is what appears if your Safety PIN is used.</p>
            </div>
          </div>
          <DisplayFields
            v-model:kind="displayKind"
            v-model:flat-amount="flatAmount"
            v-model:percent-amount="percentAmount"
            :preview="displaySummary"
          />
        </section>

        <p v-if="error" class="error">{{ error }}</p>
        <PrimaryButton :loading="saving" @click="submit">Activate MoMo Safety</PrimaryButton>
      </template>
    </Screen>
  </div>
</template>

<script setup lang="ts">
const { unlockSafety, subscribeSafety } = useSession()

type Phase = 'locked' | 'manage' | 'setup' | 'done'

const plans = [
  { id: '1' as const, title: '1 month', price: 'GHS 5', note: 'Monthly', badge: undefined as string | undefined },
  { id: '3' as const, title: '3 months', price: 'GHS 12', note: 'Save GHS 3', badge: 'Popular' },
  { id: '12' as const, title: '12 months', price: 'GHS 40', note: 'Save GHS 20', badge: undefined },
]

const phase = ref<Phase>('locked')
const gatePin = ref('')
const gateBusy = ref(false)
const gateError = ref<string | null>(null)

const plan = ref<'1' | '3' | '12'>('3')
const pin = ref('')
const safetyPin = ref('')
const confirmPin = ref('')
const displayKind = ref<'flat' | 'percent'>('flat')
const flatAmount = ref('24.50')
const percentAmount = ref('10')
const saving = ref(false)
const error = ref<string | null>(null)
const showPlanPicker = ref(false)
const currentPlan = ref<'1' | '3' | '12' | null>(null)
const currentDecoyLabel = ref('—')
const wasManage = ref(false)
const changedPin = ref(false)
const changedPlan = ref(false)
const changedDisplay = ref(false)
const initialDisplayKind = ref<'flat' | 'percent' | null>(null)
const initialDisplayValue = ref<number | null>(null)

function planLabel(id: string | null | undefined) {
  return plans.find((item) => item.id === id)?.title ?? 'Monthly'
}

const displaySummary = computed(() => {
  if (displayKind.value === 'flat') {
    const minor = formatAmountInput(flatAmount.value)
    return minor > 0 ? formatGhs(minor) : '—'
  }
  const percent = parsePercentInput(percentAmount.value)
  return Number.isFinite(percent) && percent > 0 ? formatPercentLabel(percent) : '—'
})

const successTitle = computed(() => {
  if (!wasManage.value) return "You're covered"
  if (changedPlan.value) return 'Plan updated'
  return 'Settings saved'
})

const successText = computed(() => {
  if (!wasManage.value) return 'MoMo Safety is active on this wallet.'
  if (changedPin.value && changedDisplay.value) return 'Your Safety PIN and shown balance were updated.'
  if (changedPin.value) return 'Your Safety PIN was updated.'
  if (changedDisplay.value) return 'Your shown balance was updated.'
  if (changedPlan.value) return 'Extra time was added to your MoMo Safety plan.'
  return 'Your MoMo Safety settings were saved.'
})

function applySafety(safety: {
  safetyActive: boolean
  plan: string | null
  displayKind: 'flat' | 'percent' | null
  displayValue: number | null
}) {
  if (safety.plan === '1' || safety.plan === '3' || safety.plan === '12') {
    plan.value = safety.plan
    currentPlan.value = safety.plan
  }
  if (safety.displayKind && safety.displayValue != null) {
    displayKind.value = safety.displayKind
    initialDisplayKind.value = safety.displayKind
    initialDisplayValue.value = safety.displayValue
    if (safety.displayKind === 'flat') {
      flatAmount.value = (safety.displayValue / 100).toFixed(2)
      currentDecoyLabel.value = formatGhs(safety.displayValue)
    } else {
      percentAmount.value = String(safety.displayValue)
      currentDecoyLabel.value = formatPercentLabel(Number(safety.displayValue))
    }
  }
}

async function unlockWithPin(value: string) {
  if (gateBusy.value) return
  gateBusy.value = true
  gateError.value = null
  try {
    const data = await unlockSafety(value)
    applySafety(data.safety)
    wasManage.value = data.view === 'manage'
    phase.value = data.view
    gatePin.value = ''
  } catch (caught: unknown) {
    gateError.value =
      apiStatus(caught) === 'invalid_credentials'
        ? 'That PIN is not correct. Try again.'
        : 'Could not open MoMo Safety. Try again.'
    gatePin.value = ''
  } finally {
    gateBusy.value = false
  }
}

function onGateDigit(digit: string) {
  if (gateBusy.value) return
  const next = `${gatePin.value}${digit}`.slice(0, 4)
  gatePin.value = next
  gateError.value = null
  if (next.length === 4) void unlockWithPin(next)
}

async function submit() {
  if (saving.value) return
  error.value = null

  if (!/^\d{4}$/.test(pin.value)) {
    error.value = 'Enter your current MoMo PIN to confirm.'
    return
  }

  const changingPin = safetyPin.value.length > 0 || confirmPin.value.length > 0
  const requireNewPin = phase.value === 'setup' || changingPin
  if (requireNewPin) {
    if (!/^\d{4}$/.test(safetyPin.value) || safetyPin.value !== confirmPin.value) {
      error.value =
        phase.value === 'manage'
          ? 'Enter a matching new Safety PIN, or leave both blank.'
          : 'Enter a matching 4-digit Safety PIN.'
      return
    }
  }

  if (phase.value === 'manage' && !showPlanPicker.value && currentPlan.value) {
    plan.value = currentPlan.value
  }

  const displayValue =
    displayKind.value === 'flat'
      ? formatAmountInput(flatAmount.value)
      : parsePercentInput(percentAmount.value)

  if (
    !Number.isFinite(displayValue) ||
    displayValue <= 0 ||
    (displayKind.value === 'percent' && displayValue > 100)
  ) {
    error.value = 'Enter a valid decoy flat amount or percent.'
    return
  }

  saving.value = true
  try {
    changedPin.value = Boolean(safetyPin.value)
    changedPlan.value = Boolean(
      phase.value === 'manage' && showPlanPicker.value && currentPlan.value && plan.value !== currentPlan.value,
    )
    changedDisplay.value =
      initialDisplayKind.value !== displayKind.value ||
      Number(initialDisplayValue.value) !== displayValue

    await subscribeSafety({
      plan: plan.value,
      pin: pin.value,
      safetyPin: safetyPin.value || undefined,
      displayKind: displayKind.value,
      displayValue,
    })
    pin.value = ''
    safetyPin.value = ''
    confirmPin.value = ''
    phase.value = 'done'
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
.page {
  height: 100%;
  min-height: 100%;
}

.gate {
  display: flex;
  flex-direction: column;
  align-items: center;
  text-align: center;
  min-height: calc(100% - 72px);
  padding: 8px 8px 28px;
}

.gate__hero {
  display: grid;
  justify-items: center;
  gap: 10px;
  margin-bottom: 28px;
  max-width: 280px;
}

.gate__icon {
  width: 56px;
  height: 56px;
  border-radius: 18px;
  background: var(--brand);
  display: grid;
  place-items: center;
  font-size: 22px;
  font-weight: 800;
  box-shadow: 0 10px 24px rgba(255, 204, 0, 0.28);
}

.gate__title {
  margin: 0;
  font-size: 22px;
  font-weight: 700;
  letter-spacing: -0.03em;
}

.gate__copy {
  margin: 0;
  color: var(--ink-soft);
  font-size: 14px;
  line-height: 1.45;
}

.gate__pin {
  width: 100%;
  margin-bottom: 28px;
}

.gate__status {
  min-height: 28px;
  margin-top: 16px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  font-size: 13px;
  color: var(--ink-soft);
}

.gate__hint {
  margin: 0;
  color: var(--ink-faint);
}

.gate__error {
  margin: 0;
  color: var(--danger);
  font-weight: 600;
}

.active-card {
  margin-bottom: 20px;
  padding: 16px;
  border-radius: var(--radius-md);
  background: var(--success-soft);
  border: 1px solid rgba(18, 137, 79, 0.18);
}

.active-card__top {
  display: flex;
  gap: 8px;
  flex-wrap: wrap;
}

.pill {
  display: inline-flex;
  align-items: center;
  height: 24px;
  padding: 0 10px;
  border-radius: 999px;
  background: var(--success);
  color: white;
  font-size: 11px;
  font-weight: 700;
}

.pill--soft {
  background: rgba(18, 137, 79, 0.12);
  color: var(--success);
}

.active-card__title {
  margin: 12px 0 0;
  font-size: 16px;
  font-weight: 700;
}

.active-card__grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 12px;
  margin-top: 14px;
}

.active-card__grid span {
  display: block;
  font-size: 11px;
  color: var(--ink-soft);
  margin-bottom: 4px;
}

.active-card__grid strong {
  font-size: 14px;
}

.dropdown {
  width: 100%;
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 12px;
  padding: 14px 16px;
  border-radius: var(--radius-md);
  border: 1px solid var(--border);
  background: var(--surface);
  cursor: pointer;
  text-align: left;
}

.dropdown--open {
  border-color: var(--ink);
  border-bottom-left-radius: 0;
  border-bottom-right-radius: 0;
}

.dropdown__label {
  margin: 0;
  font-size: 14px;
  font-weight: 700;
}

.dropdown__value {
  margin: 4px 0 0;
  font-size: 12px;
  color: var(--ink-soft);
}

.dropdown__chevron {
  width: 28px;
  height: 28px;
  border-radius: 8px;
  background: var(--surface-alt);
  display: grid;
  place-items: center;
  font-size: 14px;
  color: var(--ink);
  flex-shrink: 0;
}

.dropdown__panel {
  border: 1px solid var(--ink);
  border-top: 0;
  border-radius: 0 0 var(--radius-md) var(--radius-md);
  padding: 12px;
  background: var(--surface);
}

.dropdown__hint {
  margin: 0 0 10px;
  font-size: 12px;
  color: var(--ink-soft);
}

.block {
  margin-bottom: 24px;
}

.step {
  display: flex;
  gap: 12px;
  margin-bottom: 12px;
}

.step > span {
  width: 28px;
  height: 28px;
  border-radius: 50%;
  background: var(--ink);
  color: white;
  display: grid;
  place-items: center;
  font-size: 13px;
  font-weight: 700;
  flex-shrink: 0;
}

.step h3 {
  margin: 0;
  font-size: 15px;
}

.step p {
  margin: 4px 0 0;
  font-size: 12px;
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

.error {
  color: var(--danger);
  font-size: 13px;
  margin-bottom: 12px;
}

.success {
  display: grid;
  gap: 12px;
  padding-bottom: 24px;
}

.check {
  width: 64px;
  height: 64px;
  border-radius: 50%;
  background: var(--brand);
  display: grid;
  place-items: center;
  font-size: 28px;
  font-weight: 800;
  margin: 8px auto 0;
}

.success h2 {
  margin: 0;
  text-align: center;
  font-size: 24px;
}

.success > p {
  margin: 0;
  text-align: center;
  color: var(--ink-soft);
  font-size: 14px;
  line-height: 1.45;
}

.summary {
  background: var(--surface);
  border-radius: var(--radius-md);
  border: 1px solid var(--border);
  padding: 4px 16px;
}

.summary__row {
  display: flex;
  justify-content: space-between;
  gap: 12px;
  padding: 14px 0;
  border-bottom: 1px solid var(--border);
  font-size: 14px;
}

.summary__row span {
  color: var(--ink-soft);
}

.summary__row--last {
  border-bottom: 0;
}

.ok {
  color: var(--success);
}
</style>
