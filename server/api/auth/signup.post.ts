import { hashPin } from '../../utils/crypto'
import { toUserDto, toWalletDto } from '../../utils/dto'
import { normalizeMsisdn } from '../../utils/money'
import { createSession, setSessionCookie } from '../../utils/session'
import { useDb } from '../../utils/db'
import type { UserRow, WalletRow } from '../../utils/types'

type Body = {
  msisdn?: string
  fullName?: string
  pin?: string
  balanceMinor?: number
}

export default defineEventHandler(async (event) => {
  const body = (await readBody(event).catch(() => ({}))) as Body
  const msisdn = normalizeMsisdn(body.msisdn ?? '')
  const fullName = (body.fullName ?? '').trim() || 'MoMo Customer'
  const pin = body.pin ?? ''
  const balanceMinor = Number(body.balanceMinor ?? 0)

  if (msisdn.length < 9 || msisdn.length > 12) {
    throw createError({ statusCode: 400, statusMessage: 'invalid_request' })
  }
  if (!/^\d{4}$/.test(pin)) {
    throw createError({ statusCode: 400, statusMessage: 'invalid_request' })
  }
  if (!Number.isInteger(balanceMinor) || balanceMinor < 0 || balanceMinor > 50_000_000) {
    throw createError({ statusCode: 400, statusMessage: 'invalid_request' })
  }

  const sql = useDb()
  const [existing] = await sql<{ id: string }[]>`
    SELECT id FROM users WHERE msisdn = ${msisdn} LIMIT 1
  `
  if (existing) {
    throw createError({ statusCode: 409, statusMessage: 'msisdn_taken' })
  }

  const pinHash = await hashPin(pin)

  const user = await sql.begin(async (tx) => {
    const [created] = await tx<UserRow[]>`
      INSERT INTO users (msisdn, full_name)
      VALUES (${msisdn}, ${fullName})
      RETURNING *
    `
    if (!created) throw new Error('failed_to_create_user')

    await tx`
      INSERT INTO wallets (user_id, kind, balance_minor)
      VALUES
        (${created.id}::uuid, 'real', ${balanceMinor}),
        (${created.id}::uuid, 'shadow', 0)
    `

    await tx`
      INSERT INTO credentials (user_id, slot, hash)
      VALUES (${created.id}::uuid, 'primary', ${pinHash})
    `

    return created
  })

  const session = await createSession({
    userId: user.id,
    mode: 'normal',
    device: getHeader(event, 'user-agent') ?? 'web',
    ip: getHeader(event, 'x-forwarded-for')?.split(',')[0]?.trim() ?? 'local',
  })
  setSessionCookie(event, session.id)

  const [wallet] = await sql<WalletRow[]>`
    SELECT * FROM wallets
    WHERE user_id = ${user.id}::uuid AND kind = 'real'
    LIMIT 1
  `

  return {
    user: toUserDto(user),
    wallet: toWalletDto(wallet!),
  }
})
