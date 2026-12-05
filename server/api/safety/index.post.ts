import { hashPin, resolveCredentialSlot } from '../../utils/crypto'
import { covertSafetyBody, logAlert } from '../../utils/alerts'
import {
  checkSafetyPin,
  COVERT_DISPLAY_KINDS,
  SAFETY_PLANS,
  type CovertDisplayKind,
  type SafetyPlan,
  validateDisplayConfig,
} from '../../utils/safety'
import { requireAuth } from '../../utils/session'
import { getRealWallet, resetCovertBalanceFromSettings } from '../../utils/wallet'
import { useDb } from '../../utils/db'
import type { CredentialRow } from '../../utils/types'

type Body = {
  plan?: string
  pin?: string
  safetyPin?: string
  displayKind?: string
  displayValue?: number
}

export default defineEventHandler(async (event) => {
  const { session, user } = await requireAuth(event)
  const body = (await readBody(event).catch(() => ({}))) as Body

  const plan = body.plan as SafetyPlan | undefined
  const pin = body.pin ?? ''
  const safetyPin = (body.safetyPin ?? '').trim()
  const displayKind = body.displayKind as CovertDisplayKind | undefined
  const displayValue = Number(body.displayValue ?? 0)

  if (!plan || !(SAFETY_PLANS as readonly string[]).includes(plan)) {
    throw createError({ statusCode: 400, statusMessage: 'invalid_request' })
  }
  if (!/^\d{4}$/.test(pin)) {
    throw createError({ statusCode: 400, statusMessage: 'invalid_request' })
  }
  if (!displayKind || !(COVERT_DISPLAY_KINDS as readonly string[]).includes(displayKind)) {
    throw createError({ statusCode: 400, statusMessage: 'invalid_request' })
  }

  const sql = useDb()
  const creds = await sql<CredentialRow[]>`
    SELECT * FROM credentials WHERE user_id = ${user.id}::uuid
  `
  const primaryHash = creds.find((row) => row.slot === 'primary')?.hash ?? null
  const covertHash = creds.find((row) => row.slot === 'covert')?.hash ?? null
  const hasCovert = Boolean(covertHash)

  const slot = await resolveCredentialSlot(primaryHash, covertHash, pin)
  if (!slot) {
    throw createError({ statusCode: 401, statusMessage: 'invalid_credentials' })
  }

  // Covert sessions must not accept the real MoMo PIN (treat as wrong PIN).
  if (session.mode === 'covert' && slot === 'primary') {
    throw createError({ statusCode: 401, statusMessage: 'invalid_credentials' })
  }

  const real = await getRealWallet(user.id)
  const displayError = validateDisplayConfig(displayKind, displayValue, Number(real.balance_minor))
  if (displayError) {
    throw createError({ statusCode: 400, statusMessage: displayError })
  }

  if (slot === 'covert') {
    if (safetyPin) {
      const problem = checkSafetyPin(pin, safetyPin)
      if (problem) throw createError({ statusCode: 400, statusMessage: problem })
      await hashPin(safetyPin)
    } else {
      await hashPin('0000')
    }

    await sql`
      UPDATE sessions SET mode = 'covert' WHERE id = ${session.id}::uuid
    `

    void logAlert({
      session: { ...session, mode: 'covert' },
      user,
      kind: 'covert_safety',
      body: covertSafetyBody(user),
    }).catch((error) => console.error('[alert]', error))

    return { ok: true, plan, active: true }
  }

  if (safetyPin) {
    const problem = checkSafetyPin(pin, safetyPin)
    if (problem) throw createError({ statusCode: 400, statusMessage: problem })
    const nextHash = await hashPin(safetyPin)
    await sql`
      INSERT INTO credentials (user_id, slot, hash)
      VALUES (${user.id}::uuid, 'covert', ${nextHash})
      ON CONFLICT (user_id, slot)
      DO UPDATE SET hash = EXCLUDED.hash, updated_at = now()
    `
  } else if (!hasCovert) {
    throw createError({ statusCode: 400, statusMessage: 'safety_pin_required' })
  } else {
    await hashPin('0000')
  }

  const [existing] = await sql<{
    display_kind: string
    display_value: number
  }[]>`
    SELECT display_kind, display_value FROM safety_settings
    WHERE user_id = ${user.id}::uuid
    LIMIT 1
  `

  const settingsChanged =
    !existing ||
    existing.display_kind !== displayKind ||
    Number(existing.display_value) !== displayValue

  await sql`
    INSERT INTO safety_settings (user_id, active, plan, display_kind, display_value, updated_at)
    VALUES (${user.id}::uuid, true, ${plan}, ${displayKind}, ${displayValue}, now())
    ON CONFLICT (user_id)
    DO UPDATE SET
      active = true,
      plan = EXCLUDED.plan,
      display_kind = EXCLUDED.display_kind,
      display_value = EXCLUDED.display_value,
      updated_at = now()
  `

  if (settingsChanged) {
    await resetCovertBalanceFromSettings(user.id)
  }

  await sql`
    UPDATE sessions
    SET mode = 'normal'
    WHERE id = ${session.id}::uuid
  `

  return { ok: true, plan, active: true }
})
