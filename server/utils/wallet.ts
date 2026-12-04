import { computeCovertBudget, type CovertDisplayKind } from './safety'
import { useDb } from './db'
import type { SessionRow, WalletRow } from './types'

export async function getRealWallet(userId: string): Promise<WalletRow> {
  const sql = useDb()
  const [wallet] = await sql<WalletRow[]>`
    SELECT * FROM wallets
    WHERE user_id = ${userId}::uuid AND kind = 'real'
    LIMIT 1
  `
  if (!wallet) throw createError({ statusCode: 500, statusMessage: 'missing_real_wallet' })
  return wallet
}

export async function getShadowWallet(userId: string): Promise<WalletRow> {
  const sql = useDb()
  const [wallet] = await sql<WalletRow[]>`
    SELECT * FROM wallets
    WHERE user_id = ${userId}::uuid AND kind = 'shadow'
    LIMIT 1
  `
  if (!wallet) throw createError({ statusCode: 500, statusMessage: 'missing_shadow_wallet' })
  return wallet
}

/**
 * Covert sessions see the shadow wallet row (balance + history source).
 * Normal sessions see the real wallet. DTOs never expose kind.
 */
export async function getWalletForSession(session: SessionRow): Promise<WalletRow> {
  if (session.mode === 'covert') return getShadowWallet(session.user_id)
  return getRealWallet(session.user_id)
}

export async function resetCovertBalanceFromSettings(userId: string): Promise<number> {
  const sql = useDb()
  const real = await getRealWallet(userId)
  const [settings] = await sql<{
    display_kind: CovertDisplayKind
    display_value: number
  }[]>`
    SELECT display_kind, display_value FROM safety_settings
    WHERE user_id = ${userId}::uuid
    LIMIT 1
  `

  const next = settings
    ? computeCovertBudget(
        Number(real.balance_minor),
        settings.display_kind,
        settings.display_value,
      )
    : 0

  await sql`
    UPDATE wallets
    SET balance_minor = ${next}
    WHERE user_id = ${userId}::uuid AND kind = 'shadow'
  `
  return next
}
