import { toTransactionDto } from '../utils/dto'
import { requireAuth } from '../utils/session'
import { getWalletForSession } from '../utils/wallet'
import { useDb } from '../utils/db'
import type { TransactionRow } from '../utils/types'

export default defineEventHandler(async (event) => {
  const { session } = await requireAuth(event)
  const wallet = await getWalletForSession(session)
  const sql = useDb()

  const rows = await sql<TransactionRow[]>`
    SELECT * FROM transactions
    WHERE wallet_id = ${wallet.id}::uuid
    ORDER BY created_at DESC
    LIMIT 40
  `

  return { transactions: rows.map(toTransactionDto) }
})
