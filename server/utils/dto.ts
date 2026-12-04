import type {
  ReceiptDto,
  TransactionDto,
  TransactionRow,
  UserDto,
  UserRow,
  WalletDto,
  WalletRow,
} from './types'

export function toUserDto(user: UserRow): UserDto {
  return { id: user.id, msisdn: user.msisdn, fullName: user.full_name }
}

/** Never includes wallet kind or session mode. */
export function toWalletDto(wallet: WalletRow): WalletDto {
  return {
    id: wallet.id,
    label: 'MoMo Wallet',
    balanceMinor: Number(wallet.balance_minor),
    currency: wallet.currency,
  }
}

export function toTransactionDto(tx: TransactionRow): TransactionDto {
  return {
    id: tx.id,
    amountMinor: Number(tx.amount_minor),
    type: tx.type,
    status: 'completed',
    counterparty: tx.counterparty,
    reference: tx.reference,
    createdAt: new Date(tx.created_at).toISOString(),
  }
}

export function toReceiptDto(tx: TransactionRow): ReceiptDto {
  return {
    status: 'completed',
    reference: tx.reference,
    amountMinor: Number(tx.amount_minor),
    counterparty: tx.counterparty,
    createdAt: new Date(tx.created_at).toISOString(),
  }
}
