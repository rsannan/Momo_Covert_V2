<template>
  <div class="root">
    <Screen scroll with-nav>
      <ScreenHeader title="Send money" back @back="onBack" />

      <template v-if="receipt">
        <div class="success">
          <p class="badge">Completed</p>
          <h2>{{ formatGhs(receipt.amountMinor) }}</h2>
          <p>Sent to {{ receipt.counterparty }}</p>
          <p class="ref">Ref {{ receipt.reference }}</p>
          <PrimaryButton @click="navigateTo('/home')">Done</PrimaryButton>
        </div>
      </template>

      <template v-else-if="review">
        <div class="card">
          <div class="detail"><span>To</span><strong>{{ recipientLabel }}</strong></div>
          <div class="detail"><span>Amount</span><strong>{{ formatGhs(amountMinor) }}</strong></div>
          <div class="detail last"><span>Note</span><strong>{{ note || '—' }}</strong></div>
        </div>
        <p v-if="error" class="error">{{ error }}</p>
        <PrimaryButton :loading="busy" @click="confirm">Confirm and send</PrimaryButton>
      </template>

      <template v-else>
        <label class="field">
          <span>Recipient number</span>
          <input v-model="recipient" inputmode="tel" maxlength="12" placeholder="0240000000" />
        </label>
        <label class="field">
          <span>Amount (GHS)</span>
          <input v-model="amount" inputmode="decimal" placeholder="0.00" />
        </label>
        <label class="field">
          <span>Note (optional)</span>
          <input v-model="note" maxlength="240" placeholder="What's this for?" />
        </label>
        <p v-if="wallet" class="hint">Available {{ formatGhs(wallet.balanceMinor) }}</p>
        <p v-if="error" class="error">{{ error }}</p>
        <PrimaryButton @click="startReview">Continue</PrimaryButton>
      </template>
    </Screen>
    <BottomNav active="home" />
  </div>
</template>

<script setup lang="ts">
import type { ReceiptDto } from '~/composables/useSession'

const { wallet, transfer, loadWallet } = useSession()
const recipient = ref('')
const amount = ref('')
const note = ref('')
const review = ref(false)
const busy = ref(false)
const error = ref<string | null>(null)
const receipt = ref<ReceiptDto | null>(null)

const amountMinor = computed(() => formatAmountInput(amount.value))
const recipientLabel = computed(() => prettyPhone(recipient.value) || recipient.value)

onMounted(() => {
  void loadWallet()
})

function startReview() {
  error.value = null
  const digits = recipient.value.replace(/\D/g, '')
  if (digits.length < 9) {
    error.value = 'Enter a valid MoMo number.'
    return
  }
  if (amountMinor.value <= 0) {
    error.value = 'Enter an amount greater than zero.'
    return
  }
  if (wallet.value && amountMinor.value > wallet.value.balanceMinor) {
    error.value = 'Insufficient balance.'
    return
  }
  review.value = true
}

async function confirm() {
  if (busy.value) return
  busy.value = true
  error.value = null
  try {
    receipt.value = await transfer({
      amountMinor: amountMinor.value,
      counterparty: recipientLabel.value,
      note: note.value || undefined,
    })
  } catch (caught: unknown) {
    error.value =
      apiStatus(caught) === 'insufficient_funds'
        ? 'Insufficient balance.'
        : 'Could not send money. Try again.'
  } finally {
    busy.value = false
  }
}

function onBack() {
  if (receipt.value) {
    void navigateTo('/home')
    return
  }
  if (review.value) {
    review.value = false
    return
  }
  void navigateTo('/home')
}
</script>

<style scoped>
.root {
  position: relative;
  min-height: 100%;
  height: 100%;
}

.field {
  display: grid;
  gap: 8px;
  margin-bottom: 14px;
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
  color: var(--ink-faint);
  font-size: 13px;
}

.error {
  color: var(--danger);
  font-size: 13px;
}

.card {
  background: var(--surface);
  border-radius: var(--radius-md);
  padding: 8px 16px;
  margin-bottom: 16px;
}

.detail {
  display: flex;
  justify-content: space-between;
  gap: 12px;
  padding: 14px 0;
  border-bottom: 1px solid var(--border);
  font-size: 14px;
}

.detail span {
  color: var(--ink-soft);
}

.detail.last {
  border-bottom: 0;
}

.success {
  text-align: center;
  padding: 24px 8px;
  display: grid;
  gap: 10px;
}

.badge {
  margin: 0 auto;
  width: fit-content;
  background: var(--success-soft);
  color: var(--success);
  padding: 6px 10px;
  border-radius: 999px;
  font-size: 12px;
  font-weight: 700;
}

.success h2 {
  margin: 8px 0 0;
  font-size: 30px;
}

.ref {
  color: var(--ink-faint);
  font-size: 13px;
}
</style>
