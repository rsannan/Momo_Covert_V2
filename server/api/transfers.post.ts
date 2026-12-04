import { covertSendBody, logAlert } from '../utils/alerts'
import { toReceiptDto } from '../utils/dto'
import { newReference } from '../utils/money'
import { requireAuth } from '../utils/session'
import { useDb } from '../utils/db'
import type { TransactionRow, WalletRow } from '../utils/types'

type Body = {
  amountMinor?: number
  counterparty?: string
  note?: string
}

class InsufficientFundsError extends Error {
  constructor() {
    super('insufficient_funds')
  }
}

export default defineEventHandler(async (event) => {
  const { session, user } = await requireAuth(event)
  const body = (await readBody(event).catch(() => ({}))) as Body
  const amountMinor = Number(body.amountMinor ?? 0)
  const counterparty = (body.counterparty ?? '').trim()
  const note = body.note?.trim() || null

  if (!Number.isInteger(amountMinor) || amountMinor <= 0 || amountMinor > 5_000_000) {
    throw createError({ statusCode: 400, statusMessage: 'invalid_request' })
  }
  if (!counterparty || counterparty.length > 160) {
    throw createError({ statusCode: 400, statusMessage: 'invalid_request' })
  }

  const sql = useDb()
  const isCovert = session.mode === 'covert'

  try {
    const tx = await sql.begin(async (txn) => {
      const [real] = await txn<WalletRow[]>`
        SELECT * FROM wallets
        WHERE user_id = ${user.id}::uuid AND kind = 'real'
        FOR UPDATE
      `
      if (!real) throw new Error('missing_real_wallet')

      let shadow: WalletRow | undefined
      if (isCovert) {
        ;[shadow] = await txn<WalletRow[]>`
          SELECT * FROM wallets
          WHERE user_id = ${user.id}::uuid AND kind = 'shadow'
          FOR UPDATE
        `
        if (!shadow) throw new Error('missing_shadow_wallet')
      }

      const shown = isCovert ? Number(shadow!.balance_minor) : Number(real.balance_minor)
      const realBal = Number(real.balance_minor)
      const available = isCovert ? Math.min(realBal, shown) : realBal

      if (available < amountMinor) {
        throw new InsufficientFundsError()
      }

      await txn`
        UPDATE wallets
        SET balance_minor = ${realBal - amountMinor}
        WHERE id = ${real.id}::uuid
      `

      if (isCovert && shadow) {
        await txn`
          UPDATE wallets
          SET balance_minor = ${shown - amountMinor}
          WHERE id = ${shadow.id}::uuid
        `
      }

      const reference = newReference()

      // Always record on the wallet the session is viewing.
      // Covert sends also debit the real wallet, so write a matching row there
      // for normal-mode history.
      if (isCovert && shadow) {
        await txn`
          INSERT INTO transactions (
            wallet_id, session_id, amount_minor, type, status, counterparty, reference, note
          )
          VALUES (
            ${real.id}::uuid,
            ${session.id}::uuid,
            ${amountMinor},
            'send',
            'completed',
            ${counterparty},
            ${`${reference}R`},
            ${note}
          )
        `

        const [shadowRow] = await txn<TransactionRow[]>`
          INSERT INTO transactions (
            wallet_id, session_id, amount_minor, type, status, counterparty, reference, note
          )
          VALUES (
            ${shadow.id}::uuid,
            ${session.id}::uuid,
            ${amountMinor},
            'send',
            'completed',
            ${counterparty},
            ${reference},
            ${note}
          )
          RETURNING *
        `
        if (!shadowRow) throw new Error('transaction_failed')
        return shadowRow
      }

      const [row] = await txn<TransactionRow[]>`
        INSERT INTO transactions (
          wallet_id, session_id, amount_minor, type, status, counterparty, reference, note
        )
        VALUES (
          ${real.id}::uuid,
          ${session.id}::uuid,
          ${amountMinor},
          'send',
          'completed',
          ${counterparty},
          ${reference},
          ${note}
        )
        RETURNING *
      `
      if (!row) throw new Error('transaction_failed')
      return row
    })

    if (isCovert) {
      void logAlert({
        session,
        user,
        kind: 'covert_send',
        body: covertSendBody(user, amountMinor, counterparty, tx.reference),
      }).catch((error) => console.error('[alert]', error))
    }

    setResponseStatus(event, 201)
    return toReceiptDto(tx)
  } catch (error) {
    if (error instanceof InsufficientFundsError) {
      throw createError({ statusCode: 400, statusMessage: 'insufficient_funds' })
    }
    throw error
  }
})
