import { clearSessionCookie, endSession, requireAuth } from '../../utils/session'

export default defineEventHandler(async (event) => {
  const { session } = await requireAuth(event)
  await endSession(session.id)
  clearSessionCookie(event)
  return { ok: true }
})
