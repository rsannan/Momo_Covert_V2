export type UserRow = {
  id: string
  msisdn: string
  full_name: string
  created_at: Date
}

export type WalletRow = {
  id: string
  user_id: string
  kind: 'real' | 'shadow'
  balance_minor: number
  currency: string
  created_at: Date
}

export type SessionRow = {
  id: string
  user_id: string
  mode: 'normal' | 'covert'
  device: string | null
  ip: string | null
  started_at: Date
  ended_at: Date | null
}

export type CredentialRow = {
  id: string
  user_id: string
  slot: 'primary' | 'covert'
  hash: string
  updated_at: Date
}

export type TransactionRow = {
  id: string
  wallet_id: string
  session_id: string | null
  amount_minor: number
  type: 'send' | 'receive' | 'cashout' | 'airtime'
  status: 'completed'
  counterparty: string
  reference: string
  note: string | null
  created_at: Date
}

export type SafetySettingsRow = {
  user_id: string
  active: boolean
  plan: string
  display_kind: 'flat' | 'percent'
  display_value: number
  updated_at: Date
}

export type AlertRow = {
  id: string
  session_id: string
  user_id: string
  kind: 'covert_login' | 'covert_send' | 'covert_safety'
  status: 'simulated'
  body: string
  created_at: Date
}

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

export type ReceiptDto = {
  status: 'completed'
  reference: string
  amountMinor: number
  counterparty: string
  createdAt: string
}
