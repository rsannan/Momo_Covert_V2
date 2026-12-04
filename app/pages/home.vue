<template>
  <div class="root">
    <Screen scroll with-nav>
      <header class="header">
        <div>
          <p class="greeting">{{ greeting }}</p>
          <h1>{{ firstName }}</h1>
        </div>
        <button type="button" class="avatar" @click="showMenu = true">
          {{ initials }}
        </button>
      </header>

      <BalanceCard
        v-if="wallet"
        :label="wallet.label"
        :balance-minor="wallet.balanceMinor"
        :hidden="hidden"
        @toggle="hidden = !hidden"
        @send="navigateTo('/send')"
        @cashout="toast = 'Cash out is not in this demo.'"
      />

      <div class="services">
        <button type="button" class="tile" @click="navigateTo('/send')">Send</button>
        <button type="button" class="tile" @click="demoReceive">Receive</button>
        <button type="button" class="tile" @click="toast = 'Airtime is not in this demo.'">
          Airtime
        </button>
        <button type="button" class="tile" @click="navigateTo('/security')">Safety</button>
      </div>

      <section class="recent">
        <div class="recent__head">
          <h2>Recent</h2>
          <NuxtLink to="/history">See all</NuxtLink>
        </div>
        <TransactionRow v-for="tx in transactions.slice(0, 4)" :key="tx.id" :tx="tx" />
        <p v-if="!transactions.length" class="empty">No transactions yet.</p>
      </section>
    </Screen>

    <BottomNav />

    <div v-if="showMenu" class="sheet" @click.self="showMenu = false">
      <div class="sheet__panel">
        <p class="sheet__title">{{ user?.fullName }}</p>
        <p class="sheet__sub">{{ user?.msisdn }}</p>
        <SettingsRow title="Security centre" @click="goSecurity" />
        <SettingsRow title="Sign out" @click="doLogout" />
        <PrimaryButton class="close" @click="showMenu = false">Close</PrimaryButton>
      </div>
    </div>

    <p v-if="toast" class="toast">{{ toast }}</p>
  </div>
</template>

<script setup lang="ts">
const { user, wallet, transactions, loadWallet, loadTransactions, receive, logout } = useSession()

const hidden = ref(false)
const showMenu = ref(false)
const toast = ref('')

const firstName = computed(() => user.value?.fullName.split(' ')[0] ?? 'Customer')
const initials = computed(() =>
  (user.value?.fullName ?? 'M')
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? '')
    .join(''),
)

const greeting = computed(() => {
  const hour = new Date().getHours()
  if (hour < 12) return 'Good morning'
  if (hour < 17) return 'Good afternoon'
  return 'Good evening'
})

onMounted(async () => {
  await Promise.all([loadWallet(), loadTransactions()])
})

watch(toast, (value) => {
  if (!value) return
  window.setTimeout(() => {
    if (toast.value === value) toast.value = ''
  }, 2200)
})

async function demoReceive() {
  try {
    await receive(1000)
    toast.value = 'GHS 10.00 added to your wallet.'
  } catch {
    toast.value = 'Could not receive money.'
  }
}

function goSecurity() {
  showMenu.value = false
  void navigateTo('/security')
}

async function doLogout() {
  showMenu.value = false
  await logout()
  await navigateTo('/')
}
</script>

<style scoped>
.root {
  position: relative;
  min-height: 100%;
}

.header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
}

.greeting {
  margin: 0;
  color: var(--ink-soft);
  font-size: 13px;
}

.header h1 {
  margin: 4px 0 0;
  font-size: 22px;
}

.avatar {
  width: 44px;
  height: 44px;
  border-radius: 50%;
  border: 0;
  background: var(--brand);
  font-weight: 800;
  cursor: pointer;
}

.services {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 8px;
  margin: 20px 0;
}

.tile {
  height: 72px;
  border: 0;
  border-radius: var(--radius-md);
  background: var(--surface);
  font-size: 12px;
  font-weight: 700;
  cursor: pointer;
}

.recent__head {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 4px;
}

.recent h2 {
  margin: 0;
  font-size: 17px;
}

.recent a {
  font-size: 13px;
  font-weight: 600;
  text-decoration: none;
  color: var(--ink-soft);
}

.empty {
  color: var(--ink-faint);
  font-size: 13px;
}

.sheet {
  position: absolute;
  inset: 0;
  background: var(--overlay);
  display: flex;
  align-items: flex-end;
  z-index: 20;
}

.sheet__panel {
  width: 100%;
  background: var(--surface-alt);
  border-radius: 24px 24px 0 0;
  padding: 20px 16px 28px;
  display: grid;
  gap: 8px;
}

.sheet__title {
  margin: 0;
  font-weight: 700;
}

.sheet__sub {
  margin: 0 0 8px;
  color: var(--ink-soft);
  font-size: 13px;
}

.close {
  margin-top: 8px;
}

.toast {
  position: absolute;
  left: 16px;
  right: 16px;
  bottom: 88px;
  margin: 0;
  padding: 12px 14px;
  border-radius: var(--radius-md);
  background: var(--ink);
  color: white;
  font-size: 13px;
  z-index: 30;
  text-align: center;
}
</style>
