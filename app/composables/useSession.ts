export type UserDto = {
  id: string
  msisdn: string
  fullName: string
}

export type WalletDto = {
  id: string
  label: string
  balanceMinor: number
  currency: string
}

export type TransactionDto = {
  id: string
  amountMinor: number
  type: string
  status: 'completed'
  counterparty: string
  reference: string
  createdAt: string
}

export type SafetyOverview = {
  safetyActive: boolean
  plan: string | null
  displayKind: 'flat' | 'percent' | null
  displayValue: number | null
}

export type ReceiptDto = {
  status: 'completed'
  reference: string
  amountMinor: number
  counterparty: string
  createdAt: string
}

export function useSession() {
  const user = useState<UserDto | null>('session-user', () => null)
  const wallet = useState<WalletDto | null>('session-wallet', () => null)
  const transactions = useState<TransactionDto[]>('session-txs', () => [])
  const transactionsLoaded = useState('session-txs-loaded', () => false)
  const security = useState<SafetyOverview | null>('session-safety', () => null)
  const ready = useState('session-ready', () => false)

  async function refreshMe() {
    try {
      const data = await $fetch<{ user: UserDto; wallet: WalletDto }>('/api/auth/me')
      user.value = data.user
      wallet.value = data.wallet
      return true
    } catch {
      user.value = null
      wallet.value = null
      return false
    } finally {
      ready.value = true
    }
  }

  async function login(msisdn: string, pin: string) {
    const data = await $fetch<{ user: UserDto; wallet: WalletDto }>('/api/auth/login', {
      method: 'POST',
      body: { msisdn, pin },
      // Surface hung serverless/DB calls instead of spinning forever in the UI.
      timeout: 25_000,
    })
    user.value = data.user
    wallet.value = data.wallet
    ready.value = true
  }

  async function signup(input: {
    msisdn: string
    fullName: string
    pin: string
    balanceMinor: number
  }) {
    const data = await $fetch<{ user: UserDto; wallet: WalletDto }>('/api/auth/signup', {
      method: 'POST',
      body: input,
    })
    user.value = data.user
    wallet.value = data.wallet
    ready.value = true
  }

  async function logout() {
    try {
      await $fetch('/api/auth/logout', { method: 'POST' })
    } finally {
      user.value = null
      wallet.value = null
      transactions.value = []
      transactionsLoaded.value = false
      security.value = null
    }
  }

  async function loadWallet() {
    const data = await $fetch<{ wallet: WalletDto }>('/api/wallet')
    wallet.value = data.wallet
  }

  async function loadTransactions() {
    const data = await $fetch<{ transactions: TransactionDto[] }>('/api/transactions')
    transactions.value = data.transactions
    transactionsLoaded.value = true
  }

  async function transfer(input: {
    amountMinor: number
    counterparty: string
    note?: string
  }) {
    const receipt = await $fetch<ReceiptDto>('/api/transfers', {
      method: 'POST',
      body: input,
    })
    await Promise.all([loadWallet(), loadTransactions()])
    return receipt
  }

  async function receive(amountMinor: number, counterparty = 'Demo deposit') {
    const receipt = await $fetch<ReceiptDto>('/api/transfers/receive', {
      method: 'POST',
      body: { amountMinor, counterparty },
    })
    await Promise.all([loadWallet(), loadTransactions()])
    return receipt
  }

  async function loadSecurity() {
    security.value = await $fetch<SafetyOverview>('/api/safety')
  }

  async function unlockSafety(pin: string) {
    const data = await $fetch<{
      view: 'manage' | 'setup'
      safety: SafetyOverview
    }>('/api/safety/unlock', {
      method: 'POST',
      body: { pin },
    })
    security.value = data.safety
    return data
  }

  async function subscribeSafety(input: {
    plan: string
    pin: string
    safetyPin?: string
    displayKind: 'flat' | 'percent'
    displayValue: number
  }) {
    await $fetch('/api/safety', { method: 'POST', body: input })
    await loadSecurity()
  }

  return {
    user,
    wallet,
    transactions,
    transactionsLoaded,
    security,
    ready,
    refreshMe,
    login,
    signup,
    logout,
    loadWallet,
    loadTransactions,
    transfer,
    receive,
    loadSecurity,
    unlockSafety,
    subscribeSafety,
  }
}
