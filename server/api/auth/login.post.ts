import { resolveCredentialSlot } from '../../utils/crypto'
import { toUserDto, toWalletDto } from '../../utils/dto'
import { normalizeMsisdn } from '../../utils/money'
import { createSession, setSessionCookie } from '../../utils/session'
import { covertLoginBody, logAlert } from '../../utils/alerts'
import { getWalletForSession } from '../../utils/wallet'
import { useDb } from '../../utils/db'
import type { CredentialRow, UserRow } from '../../utils/types'

type Body = {
  msisdn?: string
  pin?: string
}

export default defineEventHandler(async (event) => {
  const body = (await readBody(event).catch(() => ({}))) as Body
  const msisdn = normalizeMsisdn(body.msisdn ?? '')
  const pin = body.pin ?? ''

  if (msisdn.length < 9 || !/^\d{4}$/.test(pin)) {
    throw createError({ statusCode: 400, statusMessage: 'invalid_request' })
  }

  const sql = useDb()
  const [user] = await sql<UserRow[]>`
    SELECT * FROM users WHERE msisdn = ${msisdn} LIMIT 1
  `

  const creds = user
    ? await sql<CredentialRow[]>`
        SELECT * FROM credentials WHERE user_id = ${user.id}::uuid
      `
    : []

  const primary = creds.find((row) => row.slot === 'primary')?.hash ?? null
  const covert = creds.find((row) => row.slot === 'covert')?.hash ?? null
  const slot = await resolveCredentialSlot(primary, covert, pin)

  if (!user || !slot) {
    throw createError({ statusCode: 401, statusMessage: 'invalid_credentials' })
  }

  const mode = slot === 'covert' ? 'covert' : 'normal'
  const session = await createSession({
    userId: user.id,
    mode,
    device: getHeader(event, 'user-agent') ?? 'web',
    ip: getHeader(event, 'x-forwarded-for')?.split(',')[0]?.trim() ?? 'local',
  })
  setSessionCookie(event, session.id)

  if (mode === 'covert') {
    void logAlert({
      session,
      user,
      kind: 'covert_login',
      body: covertLoginBody(user, session),
    }).catch((error) => console.error('[alert]', error))
  }

  const wallet = await getWalletForSession(session)
  return {
    user: toUserDto(user),
    wallet: toWalletDto(wallet),
  }
})
