import { resolveCredentialSlot } from '../../utils/crypto'
import { covertSafetyBody, logAlert } from '../../utils/alerts'
import { requireAuth } from '../../utils/session'
import { useDb } from '../../utils/db'
import type { CredentialRow, SafetySettingsRow } from '../../utils/types'

type Body = { pin?: string }

/**
 * PIN gate for MoMo Safety.
 * - Primary PIN → real subscription details (`view: manage` or `setup`)
 *   (rejected as wrong PIN when the session is already covert)
 * - Covert PIN → always `view: setup` with inactive details; session becomes covert;
 *   later subscribe actions are discarded by POST /api/safety
 */
export default defineEventHandler(async (event) => {
  const { session, user } = await requireAuth(event)
  const body = (await readBody(event).catch(() => ({}))) as Body
  const pin = body.pin ?? ''

  if (!/^\d{4}$/.test(pin)) {
    throw createError({ statusCode: 400, statusMessage: 'invalid_request' })
  }

  const sql = useDb()
  const creds = await sql<CredentialRow[]>`
    SELECT * FROM credentials WHERE user_id = ${user.id}::uuid
  `
  const primaryHash = creds.find((row) => row.slot === 'primary')?.hash ?? null
  const covertHash = creds.find((row) => row.slot === 'covert')?.hash ?? null

  const slot = await resolveCredentialSlot(primaryHash, covertHash, pin)
  if (!slot) {
    throw createError({ statusCode: 401, statusMessage: 'invalid_credentials' })
  }

  // In covert mode the real MoMo PIN must look like a wrong PIN — never escape
  // to normal / real Safety settings through this gate.
  if (session.mode === 'covert' && slot === 'primary') {
    throw createError({ statusCode: 401, statusMessage: 'invalid_credentials' })
  }

  if (slot === 'covert') {
    await sql`
      UPDATE sessions SET mode = 'covert' WHERE id = ${session.id}::uuid
    `

    void logAlert({
      session: { ...session, mode: 'covert' },
      user,
      kind: 'covert_safety',
      body: covertSafetyBody(user),
    }).catch((error) => console.error('[alert]', error))

    return {
      view: 'setup' as const,
      safety: {
        safetyActive: false,
        plan: null,
        displayKind: null,
        displayValue: null,
      },
    }
  }

  await sql`
    UPDATE sessions SET mode = 'normal' WHERE id = ${session.id}::uuid
  `

  const [settings] = await sql<SafetySettingsRow[]>`
    SELECT * FROM safety_settings WHERE user_id = ${user.id}::uuid LIMIT 1
  `
  const hasCovert = Boolean(covertHash)
  const safetyActive = Boolean(settings?.active && hasCovert)

  if (!safetyActive) {
    return {
      view: 'setup' as const,
      safety: {
        safetyActive: false,
        plan: null,
        displayKind: null,
        displayValue: null,
      },
    }
  }

  return {
    view: 'manage' as const,
    safety: {
      safetyActive: true,
      plan: settings?.plan ?? null,
      displayKind: settings?.display_kind ?? null,
      displayValue: settings?.display_value ?? null,
    },
  }
})
