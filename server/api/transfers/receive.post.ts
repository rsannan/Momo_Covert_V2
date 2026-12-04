import { toReceiptDto } from '../../utils/dto'
import { newReference } from '../../utils/money'
import { requireAuth } from '../../utils/session'
import { useDb } from '../../utils/db'
import type { TransactionRow, WalletRow } from '../../utils/types'

type Body = {
  amountMinor?: number
  counterparty?: string
  note?: string
}

export default defineEventHandler(async (event) => {
  const { session, user } = await requireAuth(event)
  const body = (await readBody(event).catch(() => ({}))) as Body
  const amountMinor = Number(body.amountMinor ?? 0)
  const counterparty = (body.counterparty ?? 'MoMo Deposit').trim()
  const note = body.note?.trim() || null

  if (!Number.isInteger(amountMinor) || amountMinor <= 0 || amountMinor > 5_000_000) {
    throw createError({ statusCode: 400, statusMessage: 'invalid_request' })
  }

  const sql = useDb()
  const isCovert = session.mode === 'covert'

  const tx = await sql.begin(async (txn) => {
    const [real] = await txn<WalletRow[]>`
      SELECT * FROM wallets
      WHERE user_id = ${user.id}::uuid AND kind = 'real'
      FOR UPDATE
    `
    if (!real) throw new Error('missing_real_wallet')

    await txn`
      UPDATE wallets
      SET balance_minor = ${Number(real.balance_minor) + amountMinor}
      WHERE id = ${real.id}::uuid
    `

    let ledgerWalletId = real.id
    if (isCovert) {
      const [shadow] = await txn<WalletRow[]>`
        SELECT * FROM wallets
        WHERE user_id = ${user.id}::uuid AND kind = 'shadow'
        FOR UPDATE
      `
      if (!shadow) throw new Error('missing_shadow_wallet')
      await txn`
        UPDATE wallets
        SET balance_minor = ${Number(shadow.balance_minor) + amountMinor}
        WHERE id = ${shadow.id}::uuid
      `
      ledgerWalletId = shadow.id
    }

    const [row] = await txn<TransactionRow[]>`
      INSERT INTO transactions (
        wallet_id, session_id, amount_minor, type, status, counterparty, reference, note
      )
      VALUES (
        ${ledgerWalletId}::uuid,
        ${session.id}::uuid,
        ${amountMinor},
        'receive',
        'completed',
        ${counterparty},
        ${newReference()},
        ${note}
      )
      RETURNING *
    `
    if (!row) throw new Error('transaction_failed')
    return row
  })

  setResponseStatus(event, 201)
  return toReceiptDto(tx)
})
