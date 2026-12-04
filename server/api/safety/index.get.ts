import { requireAuth } from '../../utils/session'
import { useDb } from '../../utils/db'
import type { SafetySettingsRow } from '../../utils/types'

function inactivePayload() {
  return {
    safetyActive: false,
    plan: null,
    displayKind: null,
    displayValue: null,
  }
}

export default defineEventHandler(async (event) => {
  const { session, user } = await requireAuth(event)

  // Covert sessions always see MoMo Safety as inactive — same shape as a new user.
  if (session.mode === 'covert') {
    return inactivePayload()
  }

  const sql = useDb()
  const [settings] = await sql<SafetySettingsRow[]>`
    SELECT * FROM safety_settings WHERE user_id = ${user.id}::uuid LIMIT 1
  `

  const [covert] = await sql<{ id: string }[]>`
    SELECT id FROM credentials
    WHERE user_id = ${user.id}::uuid AND slot = 'covert'
    LIMIT 1
  `

  return {
    safetyActive: Boolean(settings?.active && covert),
    plan: settings?.plan ?? null,
    displayKind: settings?.display_kind ?? null,
    displayValue: settings?.display_value ?? null,
  }
})
